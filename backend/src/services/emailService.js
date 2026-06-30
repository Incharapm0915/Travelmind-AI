const nodemailer = require('nodemailer');
const logger = require('../utils/logger');

function createTransporter() {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS ||
      process.env.EMAIL_USER === 'your_email@gmail.com') {
    return null;
  }
  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: Number(process.env.EMAIL_PORT) || 587,
    secure: false,
    auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
  });
}

async function sendMail(to, subject, html) {
  const transporter = createTransporter();
  if (!transporter) {
    logger.warn(`Email not configured — skipped sending "${subject}" to ${to}`);
    return false;
  }
  try {
    await transporter.sendMail({
      from: `"TravelMind AI" <${process.env.EMAIL_USER}>`,
      to, subject, html,
    });
    return true;
  } catch (err) {
    logger.error('Email send failed:', err.message);
    return false;
  }
}

exports.sendWelcomeEmail = (name, email) =>
  sendMail(email, 'Welcome to TravelMind AI! ✈️', `
    <div style="font-family:Inter,sans-serif;max-width:560px;margin:auto;background:#0f0f1a;color:#fff;border-radius:16px;overflow:hidden">
      <div style="background:linear-gradient(135deg,#6366f1,#8b5cf6);padding:40px 32px;text-align:center">
        <h1 style="margin:0;font-size:28px;font-weight:800">✈️ TravelMind AI</h1>
        <p style="margin:8px 0 0;opacity:.8;font-size:15px">Your AI travel companion</p>
      </div>
      <div style="padding:32px">
        <h2 style="color:#a5b4fc;margin:0 0 12px">Welcome, ${name}! 🌍</h2>
        <p style="color:rgba(255,255,255,.7);line-height:1.7;margin:0 0 24px">
          Your account is ready. Start planning your first AI-powered trip — get personalized itineraries,
          budget breakdowns, hidden gems, and more in seconds.
        </p>
        <a href="${process.env.FRONTEND_URL || 'http://localhost:5173'}/dashboard"
           style="display:inline-block;background:linear-gradient(135deg,#6366f1,#8b5cf6);color:#fff;padding:14px 32px;border-radius:12px;text-decoration:none;font-weight:700;font-size:15px">
          Start Planning →
        </a>
        <p style="color:rgba(255,255,255,.3);font-size:12px;margin:32px 0 0">
          TravelMind AI · Built with ❤️ for smart travelers
        </p>
      </div>
    </div>
  `);

exports.sendPasswordResetEmail = (name, email, resetToken) => {
  const resetURL = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/reset-password?token=${resetToken}`;
  return sendMail(email, 'Reset your TravelMind AI password', `
    <div style="font-family:Inter,sans-serif;max-width:560px;margin:auto;background:#0f0f1a;color:#fff;border-radius:16px;overflow:hidden">
      <div style="background:linear-gradient(135deg,#6366f1,#8b5cf6);padding:40px 32px;text-align:center">
        <h1 style="margin:0;font-size:28px;font-weight:800">✈️ TravelMind AI</h1>
      </div>
      <div style="padding:32px">
        <h2 style="color:#a5b4fc;margin:0 0 12px">Password Reset</h2>
        <p style="color:rgba(255,255,255,.7);line-height:1.7;margin:0 0 8px">Hi ${name},</p>
        <p style="color:rgba(255,255,255,.7);line-height:1.7;margin:0 0 24px">
          Click the button below to reset your password. This link expires in <strong>1 hour</strong>.
          If you didn't request this, ignore this email.
        </p>
        <a href="${resetURL}"
           style="display:inline-block;background:linear-gradient(135deg,#6366f1,#8b5cf6);color:#fff;padding:14px 32px;border-radius:12px;text-decoration:none;font-weight:700;font-size:15px">
          Reset Password →
        </a>
        <p style="color:rgba(255,255,255,.3);font-size:12px;margin:32px 0 0">
          Link expires in 1 hour · TravelMind AI
        </p>
      </div>
    </div>
  `);
};
