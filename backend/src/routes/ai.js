const router = require('express').Router();
const aiController = require('../controllers/aiController');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);

router.post('/generate-itinerary', aiController.generateItinerary);
router.post('/save-trip', aiController.saveGeneratedTrip);
router.post('/chat', aiController.chatWithAI);
router.post('/chat/save', aiController.saveChatMessage);
router.get('/chat/history', aiController.getChatHistory);
router.get('/chat/:id', aiController.getChatById);
router.get('/optimize-budget/:tripId', aiController.optimizeBudget);
router.get('/hidden-gems', aiController.getHiddenGems);
router.post('/packing-list', aiController.generatePackingList);

module.exports = router;
