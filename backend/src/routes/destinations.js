const router = require('express').Router();
const Destination = require('../models/Destination');
const { authenticate } = require('../middleware/auth');

router.get('/', async (req, res) => {
  const { q, continent, travelStyle, page = 1, limit = 12, trending } = req.query;
  const query = { isActive: true };

  if (q) query.$text = { $search: q };
  if (continent) query.continent = continent;
  if (travelStyle) query.travelStyle = travelStyle;
  if (trending === 'true') query.isTrending = true;

  const [destinations, total] = await Promise.all([
    Destination.find(query)
      .sort(q ? { score: { $meta: 'textScore' } } : { viewCount: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .select('name country continent coverImage images tags avgBudget rating bestTimeToVisit travelStyle isTrending'),
    Destination.countDocuments(query),
  ]);

  res.json({ destinations, total, page: Number(page), pages: Math.ceil(total / limit) });
});

router.get('/trending', async (req, res) => {
  const destinations = await Destination.find({ isActive: true, isTrending: true })
    .limit(6)
    .select('name country coverImage tags avgBudget rating travelStyle');
  res.json({ destinations });
});

router.get('/:id', async (req, res) => {
  const destination = await Destination.findByIdAndUpdate(
    req.params.id,
    { $inc: { viewCount: 1 } },
    { new: true }
  );
  if (!destination) return res.status(404).json({ error: 'Destination not found.' });
  res.json({ destination });
});

module.exports = router;
