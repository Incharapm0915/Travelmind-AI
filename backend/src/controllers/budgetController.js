const Expense = require('../models/Expense');
const Trip = require('../models/Trip');
const Tesseract = require('tesseract.js');
const path = require('path');

exports.getExpenses = async (req, res) => {
  const { page = 1, limit = 20, category, startDate, endDate } = req.query;
  const query = { trip: req.params.tripId, user: req.user._id };

  if (category) query.category = category;
  if (startDate || endDate) {
    query.date = {};
    if (startDate) query.date.$gte = new Date(startDate);
    if (endDate) query.date.$lte = new Date(endDate);
  }

  const [expenses, total] = await Promise.all([
    Expense.find(query).sort({ date: -1 }).skip((page - 1) * limit).limit(Number(limit)),
    Expense.countDocuments(query),
  ]);

  res.json({ expenses, total, page: Number(page), pages: Math.ceil(total / limit) });
};

exports.addExpense = async (req, res) => {
  const { title, amount, category, date, notes, location, merchantName, splitAmong } = req.body;

  const expense = await Expense.create({
    trip: req.params.tripId,
    user: req.user._id,
    paidBy: req.user._id,
    title, amount, category, date, notes, location, merchantName, splitAmong,
  });

  await Trip.findByIdAndUpdate(req.params.tripId, {
    $inc: { 'budget.spent': amount },
  });

  res.status(201).json({ message: 'Expense added!', expense });
};

exports.updateExpense = async (req, res) => {
  const oldExpense = await Expense.findOne({ _id: req.params.id, user: req.user._id });
  if (!oldExpense) return res.status(404).json({ error: 'Expense not found.' });

  const amountDiff = req.body.amount - oldExpense.amount;
  const updated = await Expense.findByIdAndUpdate(req.params.id, req.body, { new: true });

  if (amountDiff !== 0) {
    await Trip.findByIdAndUpdate(req.params.tripId, { $inc: { 'budget.spent': amountDiff } });
  }

  res.json({ message: 'Expense updated!', expense: updated });
};

exports.deleteExpense = async (req, res) => {
  const expense = await Expense.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!expense) return res.status(404).json({ error: 'Expense not found.' });

  await Trip.findByIdAndUpdate(req.params.tripId, { $inc: { 'budget.spent': -expense.amount } });
  res.json({ message: 'Expense deleted.' });
};

exports.getBudgetAnalytics = async (req, res) => {
  const trip = await Trip.findOne({ _id: req.params.tripId, user: req.user._id });
  if (!trip) return res.status(404).json({ error: 'Trip not found.' });

  const [expensesByCategory, dailyExpenses] = await Promise.all([
    Expense.aggregate([
      { $match: { trip: trip._id } },
      { $group: { _id: '$category', total: { $sum: '$amount' }, count: { $sum: 1 } } },
      { $sort: { total: -1 } },
    ]),
    Expense.aggregate([
      { $match: { trip: trip._id } },
      { $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$date' } },
        total: { $sum: '$amount' },
        count: { $sum: 1 },
      }},
      { $sort: { '_id': 1 } },
    ]),
  ]);

  const totalSpent = expensesByCategory.reduce((acc, c) => acc + c.total, 0);
  const remaining = (trip.budget?.total || 0) - totalSpent;
  const healthScore = Math.max(0, Math.min(100, Math.round((remaining / (trip.budget?.total || 1)) * 100)));

  res.json({
    totalBudget: trip.budget?.total || 0,
    totalSpent,
    remaining,
    healthScore,
    currency: trip.budget?.currency || 'INR',
    breakdown: trip.budget?.breakdown || {},
    expensesByCategory,
    dailyExpenses,
    status: healthScore > 30 ? 'on-track' : healthScore > 10 ? 'warning' : 'critical',
  });
};

exports.scanReceipt = async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No image uploaded.' });

  const result = await Tesseract.recognize(req.file.path, 'eng', {
    logger: () => {},
  });

  const text = result.data.text;

  const amountMatch = text.match(/(?:total|amount|₹|rs\.?|inr)\s*:?\s*([0-9,]+(?:\.[0-9]{1,2})?)/i);
  const dateMatch = text.match(/\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4}/);
  const merchantLines = text.split('\n').filter(l => l.trim().length > 3).slice(0, 3);

  res.json({
    success: true,
    extracted: {
      rawText: text,
      amount: amountMatch ? parseFloat(amountMatch[1].replace(',', '')) : null,
      date: dateMatch ? dateMatch[0] : null,
      merchantName: merchantLines[0]?.trim() || null,
      confidence: result.data.confidence,
    },
  });
};

exports.calculateSplits = async (req, res) => {
  const expenses = await Expense.find({ trip: req.params.tripId }).populate('paidBy', 'name');

  const balances = {};
  expenses.forEach(expense => {
    const payerId = expense.paidBy?._id?.toString();
    if (!payerId) return;

    if (!balances[payerId]) balances[payerId] = { name: expense.paidBy.name, balance: 0 };
    balances[payerId].balance += expense.amount;

    if (expense.splitAmong?.length > 0) {
      expense.splitAmong.forEach(split => {
        const splitUserId = split.user?.toString() || split.name;
        if (!balances[splitUserId]) balances[splitUserId] = { name: split.name || splitUserId, balance: 0 };
        balances[splitUserId].balance -= split.amount;
      });
    }
  });

  const settlements = [];
  const members = Object.entries(balances).map(([id, data]) => ({ id, ...data }));
  const creditors = members.filter(m => m.balance > 0).sort((a, b) => b.balance - a.balance);
  const debtors = members.filter(m => m.balance < 0).sort((a, b) => a.balance - b.balance);

  let i = 0, j = 0;
  while (i < creditors.length && j < debtors.length) {
    const credit = creditors[i];
    const debt = debtors[j];
    const amount = Math.min(credit.balance, Math.abs(debt.balance));

    if (amount > 0.01) {
      settlements.push({ from: debt.name, to: credit.name, amount: Math.round(amount * 100) / 100 });
    }

    credit.balance -= amount;
    debt.balance += amount;
    if (Math.abs(credit.balance) < 0.01) i++;
    if (Math.abs(debt.balance) < 0.01) j++;
  }

  res.json({ settlements, balances });
};
