const crypto = require('crypto');
const { OAuth2Client } = require('google-auth-library');
const User = require('../models/User');
const { generateToken } = require('../middleware/auth');
const { validationResult } = require('express-validator');
const emailService = require('../services/emailService');

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

exports.register = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ error: errors.array()[0].msg });
  }

  const { name, email, password } = req.body;

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    return res.status(409).json({ error: 'An account with this email already exists.' });
  }

  const user = await User.create({
    name,
    email,
    password,
    travelDNA: {
      budgetStyle: 'mid-range',
      travelStyle: [],
      foodPreferences: [],
      activityPreferences: [],
    },
  });

  const token = generateToken(user._id);

  // Fire-and-forget welcome email
  emailService.sendWelcomeEmail(user.name, user.email).catch(() => {});

  res.status(201).json({
    message: 'Account created successfully!',
    token,
    user: user.toPublicJSON(),
  });
};

exports.login = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ error: errors.array()[0].msg });
  }

  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+password');
  if (!user || !user.password) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }

  user.lastActive = new Date();
  await user.save({ validateBeforeSave: false });

  const token = generateToken(user._id);

  res.json({
    message: 'Login successful!',
    token,
    user: user.toPublicJSON(),
  });
};

exports.getMe = async (req, res) => {
  const user = await User.findById(req.user._id);
  res.json({ user: user.toPublicJSON() });
};

exports.updateProfile = async (req, res) => {
  const { name, bio, avatar, notificationPreferences } = req.body;

  const updatedUser = await User.findByIdAndUpdate(
    req.user._id,
    { name, bio, avatar, notificationPreferences },
    { new: true, runValidators: true }
  );

  res.json({ message: 'Profile updated successfully', user: updatedUser.toPublicJSON() });
};

exports.updateTravelDNA = async (req, res) => {
  const { budgetStyle, travelStyle, foodPreferences, activityPreferences } = req.body;

  const user = await User.findByIdAndUpdate(
    req.user._id,
    { 'travelDNA.budgetStyle': budgetStyle, 'travelDNA.travelStyle': travelStyle,
      'travelDNA.foodPreferences': foodPreferences, 'travelDNA.activityPreferences': activityPreferences },
    { new: true }
  );

  res.json({ message: 'Travel DNA updated!', travelDNA: user.travelDNA });
};

exports.googleCallback = async (req, res) => {
  const { credential } = req.body;

  if (!credential) {
    return res.status(400).json({ error: 'Google credential is required.' });
  }

  if (!process.env.GOOGLE_CLIENT_ID) {
    return res.status(503).json({ error: 'Google OAuth is not configured on this server.' });
  }

  let payload;
  try {
    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID,
    });
    payload = ticket.getPayload();
  } catch {
    return res.status(401).json({ error: 'Invalid Google credential. Please try again.' });
  }

  const { sub: googleId, email, name, picture: avatar } = payload;

  let user = await User.findOne({ $or: [{ googleId }, { email }] });

  if (!user) {
    user = await User.create({ name, email, googleId, avatar, isEmailVerified: true });
  } else if (!user.googleId) {
    user.googleId = googleId;
    await user.save({ validateBeforeSave: false });
  }

  const token = generateToken(user._id);
  res.json({ token, user: user.toPublicJSON() });
};

exports.forgotPassword = async (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ error: 'Email is required.' });

  const user = await User.findOne({ email });
  // Always respond OK to prevent email enumeration
  if (!user) return res.json({ message: 'If that email exists, a reset link has been sent.' });

  const resetToken = crypto.randomBytes(32).toString('hex');
  user.passwordResetToken = crypto.createHash('sha256').update(resetToken).digest('hex');
  user.passwordResetExpires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
  await user.save({ validateBeforeSave: false });

  const sent = await emailService.sendPasswordResetEmail(user.name, user.email, resetToken);

  res.json({
    message: sent
      ? 'Password reset link sent to your email.'
      : 'Reset link generated but email could not be sent. Check server email configuration.',
  });
};

exports.resetPassword = async (req, res) => {
  const { token, newPassword } = req.body;
  if (!token || !newPassword) return res.status(400).json({ error: 'Token and new password are required.' });
  if (newPassword.length < 8) return res.status(400).json({ error: 'Password must be at least 8 characters.' });

  const hashedToken = crypto.createHash('sha256').update(token).digest('hex');
  const user = await User.findOne({
    passwordResetToken: hashedToken,
    passwordResetExpires: { $gt: new Date() },
  });

  if (!user) return res.status(400).json({ error: 'Reset link is invalid or has expired.' });

  user.password = newPassword;
  user.passwordResetToken = undefined;
  user.passwordResetExpires = undefined;
  await user.save();

  const jwtToken = generateToken(user._id);
  res.json({ message: 'Password reset successful!', token: jwtToken, user: user.toPublicJSON() });
};

exports.changePassword = async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  const user = await User.findById(req.user._id).select('+password');
  if (!user.password || !(await user.comparePassword(currentPassword))) {
    return res.status(401).json({ error: 'Current password is incorrect.' });
  }

  user.password = newPassword;
  await user.save();

  const token = generateToken(user._id);
  res.json({ message: 'Password changed successfully.', token });
};
