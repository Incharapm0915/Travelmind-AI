const mongoose = require('mongoose');

const activitySchema = new mongoose.Schema({
  time: String,
  title: { type: String, required: true },
  description: String,
  location: String,
  coordinates: { lat: Number, lng: Number },
  estimatedCost: { type: Number, default: 0 },
  currency: { type: String, default: 'INR' },
  category: { type: String, enum: ['food', 'transport', 'accommodation', 'activity', 'shopping', 'other'] },
  duration: String,
  tips: String,
  bookingUrl: String,
  isCompleted: { type: Boolean, default: false },
  imageUrl: String,
  rating: { type: Number, min: 0, max: 5 },
});

const daySchema = new mongoose.Schema({
  dayNumber: { type: Number, required: true },
  date: Date,
  theme: String,
  weatherForecast: {
    condition: String,
    temp: Number,
    humidity: Number,
    icon: String,
  },
  sections: {
    morning: [activitySchema],
    afternoon: [activitySchema],
    evening: [activitySchema],
    night: [activitySchema],
  },
  accommodation: {
    name: String,
    address: String,
    estimatedCost: Number,
    rating: Number,
    bookingUrl: String,
    coordinates: { lat: Number, lng: Number },
  },
  transport: {
    mode: String,
    details: String,
    estimatedCost: Number,
  },
  totalDayCost: { type: Number, default: 0 },
  notes: String,
});

const tripSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true, trim: true },
  destination: { type: String, required: true },
  destinationCoordinates: { lat: Number, lng: Number },
  coverImage: { type: String, default: '' },
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  numberOfDays: { type: Number, required: true },
  numberOfTravelers: { type: Number, default: 1 },
  travelStyle: {
    type: String,
    enum: ['adventure', 'cultural', 'relaxation', 'foodie', 'budget', 'luxury', 'family', 'solo', 'couple'],
    default: 'cultural',
  },
  interests: [String],
  budget: {
    total: { type: Number, required: true },
    currency: { type: String, default: 'INR' },
    breakdown: {
      accommodation: Number,
      food: Number,
      transport: Number,
      activities: Number,
      shopping: Number,
      miscellaneous: Number,
    },
    spent: { type: Number, default: 0 },
    remaining: Number,
  },
  itinerary: [daySchema],
  status: { type: String, enum: ['planning', 'upcoming', 'ongoing', 'completed', 'cancelled'], default: 'planning' },
  visibility: { type: String, enum: ['private', 'friends', 'public'], default: 'private' },
  collaborators: [{
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    role: { type: String, enum: ['viewer', 'editor'], default: 'viewer' },
    joinedAt: { type: Date, default: Date.now },
  }],
  group: { type: mongoose.Schema.Types.ObjectId, ref: 'Group' },
  tags: [String],
  notes: String,
  rating: { type: Number, min: 0, max: 5 },
  review: String,
  aiGenerated: { type: Boolean, default: false },
  aiModel: String,
  hiddenGems: [{
    name: String,
    description: String,
    location: String,
    coordinates: { lat: Number, lng: Number },
    category: String,
    imageUrl: String,
  }],
  pdfUrl: String,
  lastModifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

tripSchema.pre('save', function (next) {
  if (this.budget) {
    this.budget.remaining = this.budget.total - (this.budget.spent || 0);
  }
  next();
});

tripSchema.virtual('duration').get(function () {
  return Math.ceil((this.endDate - this.startDate) / (1000 * 60 * 60 * 24));
});

tripSchema.index({ user: 1, status: 1 });
tripSchema.index({ destination: 'text', title: 'text' });

module.exports = mongoose.model('Trip', tripSchema);
