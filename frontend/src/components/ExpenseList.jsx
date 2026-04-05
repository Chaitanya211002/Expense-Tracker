import { useState, useEffect } from 'react';
import axiosInstance from '../utils/axios';

const ExpenseList = ({ expenses, onExpenseDeleted, onEditExpense }) => {
  const [deleteLoading, setDeleteLoading] = useState(null);
  const [filter, setFilter] = useState('all');
  const [categories, setCategories] = useState([]);

  // Fetch categories from API
  useEffect(() => {
    const fetchCategories = async () => {
      try {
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
      }
    };
    fetchCategories();
  }, []);

  // Get category style (icon and gradient) from API data
  const getCategoryStyle = (categoryName) => {
    const category = categories.find(cat => cat.name === categoryName);
    
    // Map category names to gradients
    const gradients = {
      'Food': 'from-orange-400 to-red-400',
      'Transportation': 'from-blue-400 to-cyan-400',
      'Entertainment': 'from-purple-400 to-pink-400',
      'Shopping': 'from-pink-400 to-rose-400',
      'Bills': 'from-yellow-400 to-orange-400',
      'Healthcare': 'from-green-400 to-emerald-400',
      'Other': 'from-gray-400 to-slate-400',
    };

    if (category) {
      return {
        icon: category.icon,
        gradient: gradients[categoryName] || 'from-indigo-400 to-purple-400', // Custom categories get purple gradient
      };
    }

    // Fallback if category not found
    return { icon: '📦', gradient: 'from-gray-400 to-slate-400' };
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this expense?')) {
      return;
    }

    setDeleteLoading(id);
    try {
      await axiosInstance.delete(`/expenses/${id}`);
      onExpenseDeleted();
    } catch (error) {
      console.error('Delete failed:', error);
      alert('Failed to delete expense');
    } finally {
      setDeleteLoading(null);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const formatAmount = (amount) => {
    return `$${parseFloat(amount).toFixed(2)}`;
  };

  // Filter expenses
  const getFilteredExpenses = () => {
    const now = new Date();
    if (filter === 'month') {
      return expenses.filter(exp => {
        const expDate = new Date(exp.date);
        return expDate.getMonth() === now.getMonth() && expDate.getFullYear() === now.getFullYear();
      });
    }
    if (filter === 'week') {
      const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      return expenses.filter(exp => new Date(exp.date) >= weekAgo);
    }
    return expenses;
  };

  const filteredExpenses = getFilteredExpenses();
  const total = filteredExpenses.reduce((sum, exp) => sum + parseFloat(exp.amount), 0);

  if (expenses.length === 0) {
    return (
      <div className="bg-white rounded-2xl shadow-xl p-12 text-center border border-purple-100">
        <div className="w-24 h-24 bg-gradient-to-br from-purple-100 to-violet-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg className="w-12 h-12 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <h3 className="text-xl font-bold text-gray-800 mb-2">No expenses yet</h3>
        <p className="text-gray-600">Start tracking your expenses by adding your first one!</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Filter Tabs */}
      <div className="bg-white rounded-2xl shadow-lg p-4 border border-purple-100">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex gap-2">
            {[
              { key: 'all', label: '📊 All Time' },
              { key: 'month', label: '📅 This Month' },
              { key: 'week', label: '⏰ This Week' },
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setFilter(tab.key)}
                className={`px-4 py-2 rounded-xl font-medium transition-all duration-200 ${
                  filter === tab.key
                    ? 'bg-gradient-to-r from-purple-600 to-violet-600 text-white shadow-lg scale-105'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <div className="text-right">
            <p className="text-sm text-gray-600 font-medium">Total</p>
            <p className="text-2xl font-bold text-purple-600">{formatAmount(total)}</p>
          </div>
        </div>
      </div>

      {/* Expense Cards */}
      <div className="space-y-3">
        {filteredExpenses.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-lg p-8 text-center border border-purple-100">
            <p className="text-gray-600">No expenses found for this period</p>
          </div>
        ) : (
          filteredExpenses.map((expense, index) => {
            const categoryStyle = getCategoryStyle(expense.category);
            return (
              <div
                key={expense.id}
                className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 p-5 border border-purple-100 hover:scale-[1.01] group"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <div className="flex items-center gap-4">
                  {/* Category Icon */}
                  <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${categoryStyle.gradient} flex items-center justify-center text-3xl shadow-lg group-hover:scale-110 transition-transform`}>
                    {categoryStyle.icon}
                  </div>

                  {/* Expense Details */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-bold text-gray-800 text-lg">{expense.category}</h4>
                          <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
                            {formatDate(expense.date)}
                          </span>
                        </div>
                        {expense.description && (
                          <p className="text-sm text-gray-600 truncate">{expense.description}</p>
                        )}
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-bold text-purple-600">{formatAmount(expense.amount)}</p>
                      </div>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-2">
                    <button
                      onClick={() => onEditExpense(expense)}
                      className="p-2 bg-blue-50 text-blue-600 rounded-xl hover:bg-blue-100 transition-colors"
                      title="Edit"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                    </button>
                    <button
                      onClick={() => handleDelete(expense.id)}
                      disabled={deleteLoading === expense.id}
                      className="p-2 bg-red-50 text-red-600 rounded-xl hover:bg-red-100 transition-colors disabled:opacity-50"
                      title="Delete"
                    >
                      {deleteLoading === expense.id ? (
                        <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                      ) : (
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default ExpenseList;