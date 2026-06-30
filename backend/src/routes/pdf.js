const router = require('express').Router();
const pdfService = require('../services/pdfService');
const Trip = require('../models/Trip');
const { authenticate } = require('../middleware/auth');
const path = require('path');

router.use(authenticate);

router.get('/generate/:tripId', async (req, res) => {
  const trip = await Trip.findOne({ _id: req.params.tripId, user: req.user._id })
    .populate('user', 'name email avatar');

  if (!trip) return res.status(404).json({ error: 'Trip not found.' });

  const { buffer, fileName } = await pdfService.generateTripPDF(trip, req.user);

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);
  res.send(buffer);
});

module.exports = router;
