const router = require('express').Router({ mergeParams: true });
const budgetController = require('../controllers/budgetController');
const { authenticate } = require('../middleware/auth');
const multer = require('multer');
const path = require('path');

const upload = multer({
  dest: 'uploads/receipts/',
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = ['.jpg', '.jpeg', '.png', '.webp'];
    cb(null, allowed.includes(path.extname(file.originalname).toLowerCase()));
  },
});

router.use(authenticate);

router.get('/:tripId/expenses', budgetController.getExpenses);
router.post('/:tripId/expenses', budgetController.addExpense);
router.put('/:tripId/expenses/:id', budgetController.updateExpense);
router.delete('/:tripId/expenses/:id', budgetController.deleteExpense);
router.get('/:tripId/analytics', budgetController.getBudgetAnalytics);
router.post('/scan-receipt', upload.single('receipt'), budgetController.scanReceipt);
router.get('/:tripId/splits', budgetController.calculateSplits);

module.exports = router;
