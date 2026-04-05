const pool = require('../config/db');

// GET ALL CATEGORIES (user-specific + defaults)
const getAllCategories = async (req, res) => {
  const userId = req.user.userId;

  try {
    // Default categories (hardcoded)
    const defaultCategories = [
      { id: 'default-1', name: 'Food', icon: '🍔', color: 'bg-orange-100 text-orange-600', isDefault: true },
      { id: 'default-2', name: 'Transportation', icon: '🚗', color: 'bg-blue-100 text-blue-600', isDefault: true },
      { id: 'default-3', name: 'Entertainment', icon: '🎮', color: 'bg-purple-100 text-purple-600', isDefault: true },
      { id: 'default-4', name: 'Shopping', icon: '🛍️', color: 'bg-pink-100 text-pink-600', isDefault: true },
      { id: 'default-5', name: 'Bills', icon: '⚡', color: 'bg-yellow-100 text-yellow-600', isDefault: true },
      { id: 'default-6', name: 'Healthcare', icon: '💊', color: 'bg-green-100 text-green-600', isDefault: true },
      { id: 'default-7', name: 'Other', icon: '📦', color: 'bg-gray-100 text-gray-600', isDefault: true },
    ];

    // Get user's custom categories
    const customCategories = await pool.query(
      'SELECT * FROM categories WHERE user_id = $1 ORDER BY created_at ASC',
      [userId]
    );

    // Mark custom categories
    const customCats = customCategories.rows.map(cat => ({
      ...cat,
      isDefault: false,
      isCustom: true,
    }));

    // Combine both
    const allCategories = [...defaultCategories, ...customCats];

    res.json({
      count: allCategories.length,
      categories: allCategories,
    });

  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({ error: 'Failed to fetch categories' });
  }
};

// CREATE CATEGORY
const createCategory = async (req, res) => {
  const userId = req.user.userId;
  const { name, icon, color } = req.body;

  try {
    // Validation
    if (!name || !icon) {
      return res.status(400).json({ error: 'Name and icon are required' });
    }

    if (name.length > 50) {
      return res.status(400).json({ error: 'Category name must be 50 characters or less' });
    }

    // Check if category already exists for this user
    const existingCategory = await pool.query(
      'SELECT * FROM categories WHERE user_id = $1 AND LOWER(name) = LOWER($2)',
      [userId, name]
    );

    if (existingCategory.rows.length > 0) {
      return res.status(409).json({ error: 'Category already exists' });
    }

    // Create category
    const newCategory = await pool.query(
      `INSERT INTO categories (user_id, name, icon, color) 
       VALUES ($1, $2, $3, $4) 
       RETURNING *`,
      [userId, name, icon, color || 'bg-indigo-100 text-indigo-600']
    );

    res.status(201).json({
      message: 'Category created',
      category: {
        ...newCategory.rows[0],
        isCustom: true,
        isDefault: false,
      },
    });

  } catch (error) {
    console.error('Create category error:', error);
    res.status(500).json({ error: 'Failed to create category' });
  }
};

// UPDATE CATEGORY
const updateCategory = async (req, res) => {
  const userId = req.user.userId;
  const { id } = req.params;
  const { name, icon, color } = req.body;

  try {
    // Check if category belongs to user
    const categoryCheck = await pool.query(
      'SELECT * FROM categories WHERE id = $1 AND user_id = $2',
      [id, userId]
    );

    if (categoryCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Category not found' });
    }

    // Update category
    const updatedCategory = await pool.query(
      `UPDATE categories 
       SET name = $1, icon = $2, color = $3
       WHERE id = $4 AND user_id = $5
       RETURNING *`,
      [name, icon, color, id, userId]
    );

    res.json({
      message: 'Category updated',
      category: {
        ...updatedCategory.rows[0],
        isCustom: true,
        isDefault: false,
      },
    });

  } catch (error) {
    console.error('Update category error:', error);
    res.status(500).json({ error: 'Failed to update category' });
  }
};

// DELETE CATEGORY
const deleteCategory = async (req, res) => {
  const userId = req.user.userId;
  const { id } = req.params;

  try {
    // Check if category is being used in expenses
    const expenseCheck = await pool.query(
      `SELECT COUNT(*) as count FROM expenses 
       WHERE user_id = $1 AND category = (
         SELECT name FROM categories WHERE id = $2 AND user_id = $1
       )`,
      [userId, id]
    );

    if (parseInt(expenseCheck.rows[0].count) > 0) {
      return res.status(400).json({ 
        error: 'Cannot delete category that is being used in expenses. Please reassign those expenses first.' 
      });
    }

    // Delete category
    const result = await pool.query(
      'DELETE FROM categories WHERE id = $1 AND user_id = $2 RETURNING *',
      [id, userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Category not found' });
    }

    res.json({ message: 'Category deleted' });

  } catch (error) {
    console.error('Delete category error:', error);
    res.status(500).json({ error: 'Failed to delete category' });
  }
};

module.exports = {
  getAllCategories,
  createCategory,
  updateCategory,
  deleteCategory,
};