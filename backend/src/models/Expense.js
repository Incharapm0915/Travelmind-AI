const mongoose = require('mongoose');

const expenseSchema = new mongoose.Schema({
  trip: { type: mongoose.Schema.Types.ObjectId, ref: 'Trip', required: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true, trim: true },
  amount: { type: Number, required: true, min: 0 },
  currency: { type: String, default: 'INR' },
  category: {
    type: String,
    enum: ['accommodation', 'food', 'transport', 'activities', 'shopping', 'medical', 'miscellaneous'],
    required: true,
  },
  date: { type: Date, default: Date.now },
  notes: String,
  receiptImage: String,
  merchantName: String,
  location: String,
  isOCRExtracted: { type: Boolean, default: false },
  splitAmong: [{
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    name: String,
    amount: Number,
    isPaid: { type: Boolean, default: false },
    paidAt: Date,
  }],
  paidBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  isSettled: { type: Boolean, default: false },
  tags: [String],
}, { timestamps: true });

expenseSchema.index({ trip: 1, date: -1 });
expenseSchema.index({ user: 1, category: 1 });

module.exports = mongoose.model('Expense', expenseSchema);
