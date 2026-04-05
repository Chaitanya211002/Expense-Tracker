const pool = require('../config/db');

// CREATE EXPENSE
const createExpense = async (req, res) => {
  const { amount, category, description, date } = req.body;
  const userId = req.user.userId;

  try {
    if (!amount || !category || !date) {
      return res.status(400).json({ 
        error: 'Amount, category, and date are required' 
      });
    }

    if (amount <= 0) {
      return res.status(400).json({ error: 'Amount must be positive' });
    }

    const newExpense = await pool.query(
      `INSERT INTO expenses (user_id, amount, category, description, date) 
       VALUES ($1, $2, $3, $4, $5) 
       RETURNING *`,
      [userId, amount, category, description || '', date]
    );

    res.status(201).json({
      message: 'Expense created',
      expense: newExpense.rows[0]
    });

  } catch (error) {
    console.error('Create expense error:', error);
    res.status(500).json({ error: 'Failed to create expense' });
  }
};

// GET ALL EXPENSES
const getAllExpenses = async (req, res) => {
  const userId = req.user.userId;

  try {
    const expenses = await pool.query(
      `SELECT * FROM expenses 
       WHERE user_id = $1 
       ORDER BY date DESC, created_at DESC`,
      [userId]
    );

    res.json({
      count: expenses.rows.length,
      expenses: expenses.rows
    });

  } catch (error) {
    console.error('Get expenses error:', error);
    res.status(500).json({ error: 'Failed to fetch expenses' });
  }
};

// GET SINGLE EXPENSE
const getExpenseById = async (req, res) => {
  const userId = req.user.userId;
  const { id } = req.params;

  try {
    const expense = await pool.query(
      `SELECT * FROM expenses 
       WHERE id = $1 AND user_id = $2`,
      [id, userId]
    );

    if (expense.rows.length === 0) {
      return res.status(404).json({ error: 'Expense not found' });
    }

    res.json({ expense: expense.rows[0] });

  } catch (error) {
    console.error('Get expense error:', error);
    res.status(500).json({ error: 'Failed to fetch expense' });
  }
};

// UPDATE EXPENSE
const updateExpense = async (req, res) => {
  const userId = req.user.userId;
  const { id } = req.params;
  const { amount, category, description, date } = req.body;

  try {
    const expenseCheck = await pool.query(
      'SELECT * FROM expenses WHERE id = $1 AND user_id = $2',
      [id, userId]
    );

    if (expenseCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Expense not found' });
    }

    const updatedExpense = await pool.query(
      `UPDATE expenses 
       SET amount = $1, category = $2, description = $3, date = $4
       WHERE id = $5 AND user_id = $6
       RETURNING *`,
      [amount, category, description, date, id, userId]
    );

    res.json({
      message: 'Expense updated',
      expense: updatedExpense.rows[0]
    });

  } catch (error) {
    console.error('Update expense error:', error);
    res.status(500).json({ error: 'Failed to update expense' });
  }
};

// DELETE EXPENSE
const deleteExpense = async (req, res) => {
  const userId = req.user.userId;
  const { id } = req.params;

  try {
    const result = await pool.query(
      'DELETE FROM expenses WHERE id = $1 AND user_id = $2 RETURNING *',
      [id, userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Expense not found' });
    }

    res.json({ message: 'Expense deleted' });

  } catch (error) {
    console.error('Delete expense error:', error);
    res.status(500).json({ error: 'Failed to delete expense' });
  }
};

// UPLOAD RECEIPT
const uploadReceipt = async (req, res) => {
  const userId = req.user.userId;
  const { id } = req.params;

  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    // Check if expense belongs to user
    const expenseCheck = await pool.query(
      'SELECT * FROM expenses WHERE id = $1 AND user_id = $2',
      [id, userId]
    );

    if (expenseCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Expense not found' });
    }

    // Update with receipt URL
    const receiptUrl = `/uploads/receipts/${req.file.filename}`;
    const updated = await pool.query(
      'UPDATE expenses SET receipt_url = $1 WHERE id = $2 RETURNING *',
      [receiptUrl, id]
    );

    res.json({
      message: 'Receipt uploaded',
      expense: updated.rows[0]
    });

  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ error: 'Failed to upload receipt' });
  }
};

// EXPORT TO CSV
const { Parser } = require('json2csv');

const exportToCSV = async (req, res) => {
  const userId = req.user.userId;

  try {
    const expenses = await pool.query(
      `SELECT 
         date, category, amount, description 
       FROM expenses 
       WHERE user_id = $1 
       ORDER BY date DESC`,
      [userId]
    );

    if (expenses.rows.length === 0) {
      return res.status(404).json({ error: 'No expenses to export' });
    }

    const fields = ['date', 'category', 'amount', 'description'];
    const parser = new Parser({ fields });
    const csv = parser.parse(expenses.rows);

    res.header('Content-Type', 'text/csv');
    res.header('Content-Disposition', 'attachment; filename=expenses.csv');
    res.send(csv);

  } catch (error) {
    console.error('CSV export error:', error);
    res.status(500).json({ error: 'Failed to export CSV' });
  }
};

module.exports = {
  createExpense,
  getAllExpenses,
  getExpenseById,
  updateExpense,
  deleteExpense,
  uploadReceipt,  // ← Make sure this is exported!
  exportToCSV,
};