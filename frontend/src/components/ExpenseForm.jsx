import { useState, useEffect } from 'react';
import axiosInstance from '../utils/axios';

const ExpenseForm = ({ onExpenseAdded, expenseToEdit, onCancelEdit }) => {
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Food');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  // Categories state
  const [categories, setCategories] = useState([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [showAddCategory, setShowAddCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newCategoryIcon, setNewCategoryIcon] = useState('📌');

  // Common emoji icons
  const commonIcons = ['📌', '💼', '🏠', '🎓', '✈️', '🎨', '⚽', '🍕', '💰', '🎁', '🔧', '📱', '🚀', '💡', '🌟', '🎯'];

  // Fetch categories from API
  const fetchCategories = async () => {
    try {
      setCategoriesLoading(true);
      const response = await axiosInstance.get('/categories');
      setCategories(response.data.categories);
    } catch (error) {
      console.error('Failed to fetch categories:', error);
      // Set default categories as fallback
      setCategories([
        { id: 'default-1', name: 'Food', icon: '🍔', isDefault: true },
        { id: 'default-2', name: 'Transportation', icon: '🚗', isDefault: true },
        { id: 'default-3', name: 'Entertainment', icon: '🎮', isDefault: true },
        { id: 'default-4', name: 'Shopping', icon: '🛍️', isDefault: true },
        { id: 'default-5', name: 'Bills', icon: '⚡', isDefault: true },
        { id: 'default-6', name: 'Healthcare', icon: '💊', isDefault: true },
        { id: 'default-7', name: 'Other', icon: '📦', isDefault: true },
      ]);
    } finally {
      setCategoriesLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  // Add new custom category
  const handleAddCategory = async () => {
    if (!newCategoryName.trim()) {
      alert('Please enter a category name');
      return;
    }

    try {
      const response = await axiosInstance.post('/categories', {
        name: newCategoryName.trim(),
        icon: newCategoryIcon,
        color: 'bg-indigo-100 text-indigo-600',
      });

      // Add to local state
      setCategories([...categories, response.data.category]);
      setCategory(response.data.category.name);
      
      // Reset form
      setNewCategoryName('');
      setNewCategoryIcon('📌');
      setShowAddCategory(false);
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to add category');
    }
  };

  // Delete custom category
  const handleDeleteCategory = async (categoryId, categoryName) => {
    if (!window.confirm(`Delete category "${categoryName}"?`)) {
      return;
    }

    try {
      await axiosInstance.delete(`/categories/${categoryId}`);
      
      // Remove from local state
      setCategories(categories.filter(cat => cat.id !== categoryId));
      
      // Reset selected category if it was deleted
      if (category === categoryName) {
        setCategory('Food');
      }
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to delete category');
    }
  };

  useEffect(() => {
    if (expenseToEdit) {
      setAmount(expenseToEdit.amount);
      setCategory(expenseToEdit.category);
      setDescription(expenseToEdit.description || '');
      setDate(expenseToEdit.date);
    }
  }, [expenseToEdit]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const expenseData = {
        amount: parseFloat(amount),
        category,
        description,
        date,
      };

      if (expenseToEdit) {
        await axiosInstance.put(`/expenses/${expenseToEdit.id}`, expenseData);
      } else {
        await axiosInstance.post('/expenses', expenseData);
      }

      // Clear form
      setAmount('');
      setCategory('Food');
      setDescription('');
      setDate(new Date().toISOString().split('T')[0]);

      onExpenseAdded();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save expense');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-xl p-6 border border-purple-100 sticky top-24">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-2xl font-bold text-gray-800">
          {expenseToEdit ? '✏️ Edit Expense' : '➕ Add Expense'}
        </h3>
        {expenseToEdit && (
          <button
            onClick={onCancelEdit}
            className="text-gray-400 hover:text-gray-600"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>

      {error && (
        <div className="bg-red-50 border-l-4 border-red-500 p-3 rounded-lg mb-4">
          <p className="text-sm text-red-700">{error}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Amount */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            💰 Amount
          </label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 font-semibold">$</span>
            <input
              type="number"
              step="0.01"
              min="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full pl-8 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-purple-500 transition-all"
              placeholder="0.00"
              required
            />
          </div>
        </div>

        {/* Category */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <label className="block text-sm font-semibold text-gray-700">
              📂 Category
            </label>
            <button
              type="button"
              onClick={() => setShowAddCategory(!showAddCategory)}
              className="text-xs font-semibold text-purple-600 hover:text-purple-700 flex items-center gap-1"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
              </svg>
              Add Category
            </button>
          </div>

          {/* Add Category Form */}
          {showAddCategory && (
            <div className="mb-4 p-4 bg-purple-50 rounded-xl border-2 border-purple-200 space-y-3">
              <input
                type="text"
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                placeholder="Category name"
                className="w-full px-3 py-2 border-2 border-purple-200 rounded-lg focus:outline-none focus:border-purple-500"
                maxLength={50}
              />
              
              <div>
                <p className="text-xs font-semibold text-gray-600 mb-2">Select Icon:</p>
                <div className="grid grid-cols-8 gap-1.5">
                  {commonIcons.map((icon) => (
                    <button
                      key={icon}
                      type="button"
                      onClick={() => setNewCategoryIcon(icon)}
                      className={`aspect-square flex items-center justify-center text-xl p-1.5 rounded-lg border-2 transition-all ${
                        newCategoryIcon === icon
                          ? 'border-purple-500 bg-purple-100 scale-110'
                          : 'border-gray-200 hover:border-purple-300'
                      }`}
                    >
                      <span className="leading-none">{icon}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleAddCategory}
                  className="flex-1 bg-purple-600 text-white py-2 rounded-lg font-semibold hover:bg-purple-700 transition-colors"
                >
                  ✓ Add
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowAddCategory(false);
                    setNewCategoryName('');
                    setNewCategoryIcon('📌');
                  }}
                  className="px-4 bg-gray-200 text-gray-700 rounded-lg font-semibold hover:bg-gray-300 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {/* Category Grid */}
          {categoriesLoading ? (
            <div className="text-center py-8">
              <div className="w-8 h-8 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin mx-auto"></div>
              <p className="text-sm text-gray-500 mt-2">Loading categories...</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2.5 max-h-80 overflow-y-auto pr-1">
              {categories.map((cat) => (
                <div key={cat.id} className="relative group">
                  <button
                    type="button"
                    onClick={() => setCategory(cat.name)}
                    className={`w-full p-3.5 rounded-xl border-2 transition-all duration-200 flex flex-col items-center justify-center min-h-[80px] ${
                      category === cat.name
                        ? 'border-purple-500 bg-purple-50 shadow-md'
                        : 'border-gray-200 hover:border-purple-300 hover:shadow-sm'
                    }`}
                  >
                    <span className="text-3xl mb-1 leading-none">{cat.icon}</span>
                    <p className="text-xs font-medium text-gray-700 text-center leading-tight">{cat.name}</p>
                  </button>
                  
                  {/* Delete button for custom categories */}
                  {cat.isCustom && !cat.isDefault && (
                    <button
                      type="button"
                      onClick={() => handleDeleteCategory(cat.id, cat.name)}
                      className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center shadow-lg hover:bg-red-600"
                      title="Delete category"
                    >
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  )}
                </div>
              ))}
              </div>
          )}
          </div>

        {/* Date */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            📅 Date
          </label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-purple-500 transition-all"
            required
          />
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            📝 Description (Optional)
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-purple-500 transition-all resize-none"
            rows="3"
            placeholder="What did you spend on?"
          />
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading}
          className={`w-full py-3.5 rounded-xl font-bold text-white transition-all duration-300 ${
            loading
              ? 'bg-gray-300 cursor-not-allowed'
              : 'bg-gradient-to-r from-purple-600 to-violet-600 hover:from-purple-700 hover:to-violet-700 hover:shadow-lg hover:scale-[1.02] active:scale-[0.98]'
          }`}
        >
          {loading ? (
            <div className="flex items-center justify-center gap-2">
              <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Saving...
            </div>
          ) : (
            expenseToEdit ? '💾 Update Expense' : '✨ Add Expense'
          )}
        </button>
      </form>
    </div>
  );
};

export default ExpenseForm;