const Trip = require('../models/Trip');
const { broadcastToTrip } = require('../services/socketService');

exports.createTrip = async (req, res) => {
  const tripData = { ...req.body, user: req.user._id };
  const trip = await Trip.create(tripData);

  res.status(201).json({ message: 'Trip created successfully!', trip });
};

exports.getUserTrips = async (req, res) => {
  const { status, page = 1, limit = 10 } = req.query;
  const query = {
    $or: [
      { user: req.user._id },
      { 'collaborators.user': req.user._id },
    ],
  };
  if (status) query.status = status;

  const [trips, total] = await Promise.all([
    Trip.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .select('-itinerary'),
    Trip.countDocuments(query),
  ]);

  res.json({ trips, total, page: Number(page), pages: Math.ceil(total / limit) });
};

exports.getTripById = async (req, res) => {
  const trip = await Trip.findOne({
    _id: req.params.id,
    $or: [{ user: req.user._id }, { 'collaborators.user': req.user._id }],
  }).populate('user', 'name avatar email').populate('collaborators.user', 'name avatar');

  if (!trip) return res.status(404).json({ error: 'Trip not found.' });
  res.json({ trip });
};

exports.updateTrip = async (req, res) => {
  const trip = await Trip.findOne({ _id: req.params.id, user: req.user._id });
  if (!trip) return res.status(404).json({ error: 'Trip not found or unauthorized.' });

  Object.assign(trip, req.body);
  trip.lastModifiedBy = req.user._id;
  await trip.save();

  broadcastToTrip(trip._id.toString(), 'trip-updated', { trip, userId: req.user._id });
  res.json({ message: 'Trip updated!', trip });
};

exports.deleteTrip = async (req, res) => {
  const trip = await Trip.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!trip) return res.status(404).json({ error: 'Trip not found or unauthorized.' });
  res.json({ message: 'Trip deleted successfully.' });
};

exports.updateItinerary = async (req, res) => {
  const { itinerary } = req.body;
  const trip = await Trip.findOneAndUpdate(
    {
      _id: req.params.id,
      $or: [{ user: req.user._id }, { 'collaborators.user': req.user._id }],
    },
    { itinerary, lastModifiedBy: req.user._id },
    { new: true }
  );

  if (!trip) return res.status(404).json({ error: 'Trip not found.' });
  broadcastToTrip(trip._id.toString(), 'itinerary-synced', { itinerary, userId: req.user._id });
  res.json({ message: 'Itinerary updated!', trip });
};

exports.addCollaborator = async (req, res) => {
  const { userId, role } = req.body;
  const trip = await Trip.findOne({ _id: req.params.id, user: req.user._id });
  if (!trip) return res.status(404).json({ error: 'Trip not found.' });

  const existing = trip.collaborators.find(c => c.user.toString() === userId);
  if (existing) return res.status(409).json({ error: 'User is already a collaborator.' });

  trip.collaborators.push({ user: userId, role: role || 'viewer' });
  await trip.save();
  res.json({ message: 'Collaborator added!', trip });
};

exports.getDashboardStats = async (req, res) => {
  const userId = req.user._id;
  const [trips, upcoming, completed] = await Promise.all([
    Trip.countDocuments({ user: userId }),
    Trip.find({ user: userId, status: 'upcoming', startDate: { $gte: new Date() } })
      .sort({ startDate: 1 }).limit(3).select('title destination startDate endDate coverImage budget'),
    Trip.countDocuments({ user: userId, status: 'completed' }),
  ]);

  const recentTrips = await Trip.find({ user: userId })
    .sort({ createdAt: -1 }).limit(5)
    .select('title destination status startDate endDate budget coverImage travelStyle');

  const budgetStats = await Trip.aggregate([
    { $match: { user: userId } },
    { $group: { _id: null, totalBudget: { $sum: '$budget.total' }, totalSpent: { $sum: '$budget.spent' } } },
  ]);

  res.json({
    totalTrips: trips,
    completedTrips: completed,
    upcomingTrips: upcoming,
    recentTrips,
    budgetStats: budgetStats[0] || { totalBudget: 0, totalSpent: 0 },
  });
};

exports.searchTrips = async (req, res) => {
  const { q, status, travelStyle } = req.query;
  const query = { user: req.user._id };

  if (q) query.$text = { $search: q };
  if (status) query.status = status;
  if (travelStyle) query.travelStyle = travelStyle;

  const trips = await Trip.find(query).sort({ score: { $meta: 'textScore' } }).limit(20).select('-itinerary');
  res.json({ trips });
};
