const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const travelDNASchema = new mongoose.Schema({
  budgetStyle: { type: String, enum: ['budget', 'mid-range', 'luxury'], default: 'mid-range' },
  travelStyle: [{ type: String }],
  foodPreferences: [{ type: String }],
  activityPreferences: [{ type: String }],
  favoriteDestinations: [{ type: String }],
  avgTripDuration: { type: Number, default: 5 },
  totalTrips: { type: Number, default: 0 },
  totalSpent: { type: Number, default: 0 },
});

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, minlength: 8, select: false },
  avatar: { type: String, default: '' },
  bio: { type: String, maxlength: 500, default: '' },
  googleId: { type: String, sparse: true },
  isEmailVerified: { type: Boolean, default: false },
  emailVerificationToken: { type: String, select: false },
  passwordResetToken: { type: String, select: false },
  passwordResetExpires: { type: Date, select: false },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
  subscription: {
    plan: { type: String, enum: ['free', 'pro', 'enterprise'], default: 'free' },
    expiresAt: Date,
  },
  travelDNA: travelDNASchema,
  savedDestinations: [{ type: String }],
  notificationPreferences: {
    email: { type: Boolean, default: true },
    push: { type: Boolean, default: true },
    tripReminders: { type: Boolean, default: true },
  },
  lastActive: { type: Date, default: Date.now },
}, { timestamps: true });

userSchema.pre('save', async function (next) {
  if (!this.isModified('password') || !this.password) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

userSchema.methods.toPublicJSON = function () {
  const obj = this.toObject();
  delete obj.password;
  delete obj.__v;
  return obj;
};

userSchema.index({ email: 1 });
userSchema.index({ googleId: 1 });

module.exports = mongoose.model('User', userSchema);
