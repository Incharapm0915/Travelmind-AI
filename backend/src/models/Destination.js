const mongoose = require('mongoose');

const destinationSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  country: { type: String, required: true },
  continent: String,
  coordinates: { lat: { type: Number, required: true }, lng: { type: Number, required: true } },
  description: String,
  longDescription: String,
  images: [String],
  coverImage: String,
  tags: [String],
  travelStyle: [String],
  bestTimeToVisit: [{
    month: String,
    description: String,
    rating: Number,
  }],
  avgBudget: {
    budget: Number,
    midRange: Number,
    luxury: Number,
    currency: { type: String, default: 'INR' },
  },
  weather: {
    climate: String,
    avgTemp: Number,
    rainyMonths: [String],
  },
  hiddenGems: [{
    name: String,
    description: String,
    coordinates: { lat: Number, lng: Number },
    category: String,
    imageUrl: String,
    localTip: String,
  }],
  popularAttractions: [{
    name: String,
    description: String,
    coordinates: { lat: Number, lng: Number },
    category: String,
    avgCost: Number,
    duration: String,
    imageUrl: String,
    rating: Number,
  }],
  localFood: [{
    name: String,
    description: String,
    where: String,
    avgCost: Number,
  }],
  transport: {
    airport: Boolean,
    trainStation: Boolean,
    busHub: Boolean,
    localTransport: [String],
  },
  safety: {
    rating: { type: Number, min: 1, max: 5 },
    notes: String,
    safeAreas: [String],
    areasToAvoid: [String],
  },
  viewCount: { type: Number, default: 0 },
  savedCount: { type: Number, default: 0 },
  rating: { type: Number, default: 0 },
  reviewCount: { type: Number, default: 0 },
  isActive: { type: Boolean, default: true },
  isTrending: { type: Boolean, default: false },
}, { timestamps: true });

destinationSchema.index({ name: 'text', country: 'text', tags: 'text' });
destinationSchema.index({ coordinates: '2dsphere' });

module.exports = mongoose.model('Destination', destinationSchema);
