const aiService = require('../services/aiService');
const Trip = require('../models/Trip');
const Chat = require('../models/Chat');

exports.generateItinerary = async (req, res) => {
  const { destination, budget, numberOfDays, travelStyle, interests, numberOfTravelers, startDate, currency } = req.body;

  if (!destination || !budget || !numberOfDays) {
    return res.status(400).json({ error: 'Destination, budget, and number of days are required.' });
  }

  try {
    const itineraryData = await aiService.generateItinerary({
      destination, budget, numberOfDays, travelStyle, interests, numberOfTravelers, startDate, currency,
    });
    res.json({ success: true, itinerary: itineraryData });
  } catch (err) {
    const isExternalAuth = err.status === 401 || err.statusCode === 401;
    return res.status(isExternalAuth ? 503 : 500).json({
      error: isExternalAuth
        ? 'AI service is unavailable. Please check your GROQ_API_KEY in the server configuration.'
        : (err.message || 'Failed to generate itinerary. Please try again.'),
    });
  }
};

exports.saveGeneratedTrip = async (req, res) => {
  const { itineraryData, tripParams } = req.body;

  const startDate = tripParams.startDate ? new Date(tripParams.startDate) : new Date();
  const endDate = new Date(startDate.getTime() + tripParams.numberOfDays * 24 * 60 * 60 * 1000);

  const trip = await Trip.create({
    user: req.user._id,
    title: itineraryData.tripTitle || `${tripParams.destination} Adventure`,
    destination: tripParams.destination,
    startDate,
    endDate,
    numberOfDays: tripParams.numberOfDays,
    numberOfTravelers: tripParams.numberOfTravelers || 1,
    travelStyle: (tripParams.travelStyle || 'cultural').toLowerCase(),
    interests: tripParams.interests || [],
    budget: {
      total: tripParams.budget,
      currency: tripParams.currency || 'INR',
      breakdown: itineraryData.budgetBreakdown,
      spent: 0,
    },
    itinerary: (itineraryData.days || []).map(day => {
      const validCategories = ['food', 'transport', 'accommodation', 'activity', 'shopping', 'other'];
      const cleanActivity = (a) => ({
        ...a,
        category: validCategories.includes(a.category) ? a.category : 'other',
      });
      const cleanSections = {};
      for (const period of ['morning', 'afternoon', 'evening', 'night']) {
        cleanSections[period] = (day.sections?.[period] || [])
          .filter(a => a.title)
          .map(cleanActivity);
      }
      return {
        dayNumber: day.dayNumber,
        theme: day.theme || `Day ${day.dayNumber}`,
        totalDayCost: day.totalDayCost || 0,
        accommodation: day.accommodation,
        transport: day.transport,
        sections: cleanSections,
      };
    }),
    hiddenGems: itineraryData.hiddenGems || [],
    aiGenerated: true,
    aiModel: 'llama-3.3-70b-versatile',
    status: 'planning',
  });

  res.status(201).json({ message: 'Trip saved successfully!', trip });
};

exports.chatWithAI = async (req, res) => {
  const { messages, tripId, chatId } = req.body;

  let trip = null;
  if (tripId) {
    trip = await Trip.findOne({ _id: tripId, user: req.user._id }).select('destination budget travelStyle');
  }

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');

  let fullResponse = '';

  try {
    await aiService.streamChat(
      messages,
      trip ? { destination: trip.destination, budget: trip.budget?.total, travelStyle: trip.travelStyle } : null,
      (chunk) => {
        fullResponse += chunk;
        res.write(`data: ${JSON.stringify({ delta: chunk })}\n\n`);
      }
    );

    if (chatId) {
      await Chat.findByIdAndUpdate(chatId, {
        $push: {
          messages: {
            $each: [
              { role: 'assistant', content: fullResponse, timestamp: new Date() },
            ],
          },
        },
      });
    }

    res.write(`data: ${JSON.stringify({ done: true, fullContent: fullResponse })}\n\n`);
  } catch (error) {
    res.write(`data: ${JSON.stringify({ error: error.message })}\n\n`);
  } finally {
    res.end();
  }
};

exports.saveChatMessage = async (req, res) => {
  const { chatId, messages, tripId, context } = req.body;

  let chat;
  if (chatId) {
    chat = await Chat.findByIdAndUpdate(
      chatId,
      { $push: { messages: { $each: messages } } },
      { new: true }
    );
  } else {
    chat = await Chat.create({
      user: req.user._id,
      trip: tripId,
      messages,
      context,
      title: messages[0]?.content?.slice(0, 50) || 'New Conversation',
    });
  }

  res.json({ chat });
};

exports.getChatHistory = async (req, res) => {
  const chats = await Chat.find({ user: req.user._id })
    .sort({ updatedAt: -1 })
    .limit(20)
    .select('title updatedAt trip context');

  res.json({ chats });
};

exports.getChatById = async (req, res) => {
  const chat = await Chat.findOne({ _id: req.params.id, user: req.user._id });
  if (!chat) return res.status(404).json({ error: 'Chat not found.' });
  res.json({ chat });
};

exports.optimizeBudget = async (req, res) => {
  const trip = await Trip.findOne({ _id: req.params.tripId, user: req.user._id });
  if (!trip) return res.status(404).json({ error: 'Trip not found.' });

  const optimization = await aiService.generateBudgetOptimization(trip);
  res.json({ optimization });
};

exports.getHiddenGems = async (req, res) => {
  const { destination, interests } = req.query;
  if (!destination) return res.status(400).json({ error: 'Destination is required.' });

  const gems = await aiService.generateHiddenGems(
    destination,
    interests ? interests.split(',') : ['culture', 'food', 'nature']
  );

  res.json({ gems });
};

exports.generatePackingList = async (req, res) => {
  const { destination, travelStyle, duration, weather } = req.body;
  const packingList = await aiService.generatePackingList(destination, travelStyle, duration, weather);
  res.json({ packingList });
};
