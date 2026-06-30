const Groq = require('groq-sdk');
const logger = require('../utils/logger');

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

// Primary model — fast, high-quality
const MODEL_MAIN = 'llama-3.3-70b-versatile';
// Lighter model for quick tasks
const MODEL_FAST = 'llama-3.1-8b-instant';

const SYSTEM_PROMPT = `You are TravelMind AI, an expert travel planning assistant. You have deep knowledge of destinations worldwide, local cultures, budgeting, hidden gems, safety, food, and transport. You generate hyper-personalized, practical travel itineraries.

When generating itineraries:
- Always provide realistic cost estimates in the requested currency
- Include specific local restaurant/hotel names where possible
- Suggest hidden gems alongside popular spots
- Consider travel time between locations
- Account for rest/buffer time
- Adapt recommendations to the specified travel style and budget
- Include practical tips and warnings

Respond in valid JSON only when asked for structured data.`;

class AIService {
  async generateItinerary(params) {
    const {
      destination, budget, numberOfDays, travelStyle,
      interests, numberOfTravelers, startDate, currency = 'INR',
    } = params;

    const prompt = `Generate a detailed ${numberOfDays}-day travel itinerary for ${destination}.

Travel Details:
- Budget: ${currency} ${budget} total (for ${numberOfTravelers} traveler(s))
- Travel Style: ${travelStyle}
- Interests: ${interests.join(', ')}
- Start Date: ${startDate || 'flexible'}

Return a JSON object with this exact structure:
{
  "tripTitle": "Creative trip title",
  "destination": "${destination}",
  "overview": "2-3 sentence trip overview",
  "budgetBreakdown": {
    "accommodation": number,
    "food": number,
    "transport": number,
    "activities": number,
    "shopping": number,
    "miscellaneous": number
  },
  "hiddenGems": [
    {
      "name": "Place name",
      "description": "Why it is special",
      "location": "Area/address",
      "category": "cafe/viewpoint/market/temple/beach/etc",
      "localTip": "Insider tip"
    }
  ],
  "packingList": ["item1", "item2"],
  "travelTips": ["tip1", "tip2"],
  "days": [
    {
      "dayNumber": 1,
      "theme": "Arrival and First Impressions",
      "totalDayCost": number,
      "accommodation": {
        "name": "Hotel name",
        "address": "Full address",
        "estimatedCost": number,
        "rating": 4.2
      },
      "transport": {
        "mode": "Auto/Metro/Bus",
        "details": "How to get around today",
        "estimatedCost": number
      },
      "sections": {
        "morning": [
          {
            "time": "8:00 AM",
            "title": "Activity name",
            "description": "Detailed description",
            "location": "Specific location",
            "estimatedCost": number,
            "duration": "2 hours",
            "category": "food/activity/transport/accommodation",
            "tips": "Practical tip"
          }
        ],
        "afternoon": [],
        "evening": [],
        "night": []
      }
    }
  ]
}`;

    const response = await groq.chat.completions.create({
      model: MODEL_MAIN,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: prompt },
      ],
      temperature: 0.8,
      max_tokens: 6000,
      response_format: { type: 'json_object' },
    });

    const content = response.choices[0].message.content;
    return JSON.parse(content);
  }

  async streamChat(messages, tripContext, onChunk) {
    const contextNote = tripContext
      ? `Current trip context — Destination: ${tripContext.destination}, Budget: ${tripContext.budget}, Style: ${tripContext.travelStyle}.`
      : '';

    const systemMessage = {
      role: 'system',
      content: `${SYSTEM_PROMPT}\n\n${contextNote}\n\nBe conversational, helpful, and specific. Use markdown for formatting when it improves clarity.`,
    };

    const stream = await groq.chat.completions.create({
      model: MODEL_MAIN,
      messages: [systemMessage, ...messages],
      temperature: 0.85,
      max_tokens: 2000,
      stream: true,
    });

    let fullContent = '';
    for await (const chunk of stream) {
      const delta = chunk.choices[0]?.delta?.content || '';
      if (delta) {
        fullContent += delta;
        onChunk(delta);
      }
    }
    return fullContent;
  }

  async generateBudgetOptimization(tripData) {
    const prompt = `Analyze this trip budget and provide optimization recommendations:
Trip: ${tripData.destination} for ${tripData.numberOfDays} days
Budget: ${tripData.budget?.currency || 'INR'} ${tripData.budget?.total}
Spent so far: ${tripData.budget?.spent || 0}
Current breakdown: ${JSON.stringify(tripData.budget?.breakdown || {})}

Return JSON:
{
  "healthScore": 0-100,
  "status": "on-track/over-budget/under-budget",
  "savingsOpportunities": [{"area": "string", "suggestion": "string", "potentialSaving": number}],
  "alternatives": [{"original": "string", "alternative": "string", "saving": number}],
  "insights": ["insight1", "insight2"],
  "projectedTotal": number,
  "recommendedDailyBudget": number
}`;

    const response = await groq.chat.completions.create({
      model: MODEL_FAST,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: prompt },
      ],
      temperature: 0.6,
      max_tokens: 1500,
      response_format: { type: 'json_object' },
    });

    return JSON.parse(response.choices[0].message.content);
  }

  async generateHiddenGems(destination, interests) {
    const prompt = `Suggest 8 hidden gems and less-known spots in ${destination} for someone interested in: ${interests.join(', ')}.

Return JSON:
{
  "gems": [
    {
      "name": "string",
      "description": "string",
      "why_hidden": "string",
      "best_time": "string",
      "category": "cafe/viewpoint/market/temple/beach/etc",
      "localTip": "string",
      "avgCost": number,
      "howToGet": "string"
    }
  ]
}`;

    const response = await groq.chat.completions.create({
      model: MODEL_FAST,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: prompt },
      ],
      temperature: 0.9,
      max_tokens: 2000,
      response_format: { type: 'json_object' },
    });

    return JSON.parse(response.choices[0].message.content);
  }

  async generatePackingList(destination, travelStyle, duration, weather) {
    const prompt = `Create a smart packing list for ${duration} days in ${destination}.
Travel style: ${travelStyle}
Expected weather: ${weather || 'mixed'}

Return JSON:
{
  "categories": {
    "essentials": ["item"],
    "clothing": ["item"],
    "toiletries": ["item"],
    "electronics": ["item"],
    "documents": ["item"],
    "health": ["item"],
    "destination_specific": ["item"]
  },
  "tips": ["tip"]
}`;

    const response = await groq.chat.completions.create({
      model: MODEL_FAST,
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
      max_tokens: 1200,
      response_format: { type: 'json_object' },
    });

    return JSON.parse(response.choices[0].message.content);
  }

  async updateItineraryWithWeather(itinerary, weatherData) {
    const prompt = `Given this weather forecast: ${JSON.stringify(weatherData)}, suggest modifications to this itinerary. Focus on:
- Moving outdoor activities away from rainy periods
- Suggesting indoor alternatives on bad-weather days
- Optimal time windows for each activity

Return the modified day objects as JSON with the same structure, only including changed days.`;

    const response = await groq.chat.completions.create({
      model: MODEL_FAST,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: prompt },
      ],
      temperature: 0.7,
      max_tokens: 2000,
      response_format: { type: 'json_object' },
    });

    return JSON.parse(response.choices[0].message.content);
  }
}

module.exports = new AIService();
