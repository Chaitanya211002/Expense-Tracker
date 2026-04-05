const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const upload = require('../middleware/upload');
const {
  createExpense,
  getAllExpenses,
  getExpenseById,
  updateExpense,
  deleteExpense,
  uploadReceipt,  // ← Import this!
  exportToCSV,
} = require('../controllers/expenseController');

// All routes require authentication
router.use(authMiddleware);

// CRUD routes
router.post('/', createExpense);
router.get('/', getAllExpenses);
router.get('/:id', getExpenseById);
router.put('/:id', updateExpense);
router.delete('/:id', deleteExpense);

// Receipt upload
router.post('/:id/receipt', upload.single('receipt'), uploadReceipt);

// Export
router.get('/export/csv', exportToCSV);

module.exports = router;