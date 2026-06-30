const router = require('express').Router();
const tripController = require('../controllers/tripController');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);

router.get('/dashboard', tripController.getDashboardStats);
router.get('/search', tripController.searchTrips);
router.get('/', tripController.getUserTrips);
router.post('/', tripController.createTrip);
router.get('/:id', tripController.getTripById);
router.put('/:id', tripController.updateTrip);
router.delete('/:id', tripController.deleteTrip);
router.put('/:id/itinerary', tripController.updateItinerary);
router.post('/:id/collaborators', tripController.addCollaborator);

module.exports = router;
