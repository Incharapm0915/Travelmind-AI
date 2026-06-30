const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  role: { type: String, enum: ['user', 'assistant', 'system'], required: true },
  content: { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
  metadata: {
    tokens: Number,
    model: String,
    processingTime: Number,
  },
  attachments: [{
    type: { type: String, enum: ['image', 'file', 'location'] },
    url: String,
    name: String,
  }],
});

const chatSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  trip: { type: mongoose.Schema.Types.ObjectId, ref: 'Trip' },
  title: { type: String, default: 'New Conversation' },
  messages: [messageSchema],
  context: {
    destination: String,
    budget: Number,
    travelStyle: String,
    currentDay: Number,
  },
  isActive: { type: Boolean, default: true },
  totalTokens: { type: Number, default: 0 },
  model: { type: String, default: 'gpt-4o' },
}, { timestamps: true });

chatSchema.index({ user: 1, updatedAt: -1 });
chatSchema.index({ trip: 1 });

module.exports = mongoose.model('Chat', chatSchema);
