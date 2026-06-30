require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./src/models/User');

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('Connected to MongoDB');

  const existing = await User.findOne({ email: 'demo@travelmind.ai' });
  if (existing) {
    console.log('Demo user already exists. Done.');
    process.exit(0);
  }

  await User.create({
    name: 'Demo User',
    email: 'demo@travelmind.ai',
    password: 'password123',
    isEmailVerified: true,
    travelDNA: { budgetStyle: 'mid-range', travelStyle: [], foodPreferences: [], activityPreferences: [] },
  });

  console.log('Demo user created: demo@travelmind.ai / password123');
  process.exit(0);
}

seed().catch(err => { console.error(err); process.exit(1); });
