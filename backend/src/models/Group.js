const mongoose = require('mongoose');

const groupSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  description: String,
  avatar: String,
  creator: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  members: [{
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    role: { type: String, enum: ['admin', 'member'], default: 'member' },
    joinedAt: { type: Date, default: Date.now },
    nickname: String,
  }],
  trips: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Trip' }],
  expenses: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Expense' }],
  inviteCode: { type: String, unique: true, sparse: true },
  inviteExpiry: Date,
  totalExpenses: { type: Number, default: 0 },
  settlements: [{
    from: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    to: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    amount: Number,
    currency: { type: String, default: 'INR' },
    isSettled: { type: Boolean, default: false },
    settledAt: Date,
  }],
  chatRoomId: String,
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

groupSchema.index({ creator: 1 });
groupSchema.index({ inviteCode: 1 });
groupSchema.index({ 'members.user': 1 });

module.exports = mongoose.model('Group', groupSchema);
