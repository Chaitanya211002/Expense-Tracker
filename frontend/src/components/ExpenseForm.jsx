import { useState, useEffect } from 'react';
import axiosInstance from '../utils/axios';
import ReceiptScanner from './ReceiptScanner';

const CATEGORIES = [
  { name: 'Food', icon: '🍔', color: 'bg-orange-100 text-orange-600' },
  { name: 'Transportation', icon: '🚗', color: 'bg-blue-100 text-blue-600' },
  { name: 'Entertainment', icon: '🎮', color: 'bg-purple-100 text-purple-600' },
  { name: 'Shopping', icon: '🛍️', color: 'bg-pink-100 text-pink-600' },
  { name: 'Bills', icon: '⚡', color: 'bg-yellow-100 text-yellow-600' },
  { name: 'Healthcare', icon: '💊', color: 'bg-green-100 text-green-600' },
  { name: 'Other', icon: '📦', color: 'bg-gray-100 text-gray-600' },
];

const ExpenseForm = ({ onExpenseAdded, expenseToEdit, onCancelEdit }) => {
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Food');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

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
          <label className="block text-sm font-semibold text-gray-700 mb-3">
            📂 Category
          </label>
          <div className="grid grid-cols-2 gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.name}
                type="button"
                onClick={() => setCategory(cat.name)}
                className={`p-3 rounded-xl border-2 transition-all duration-200 ${
                  category === cat.name
                    ? 'border-purple-500 bg-purple-50 scale-105'
                    : 'border-gray-200 hover:border-purple-300'
                }`}
              >
                <span className="text-2xl">{cat.icon}</span>
                <p className="text-xs font-medium text-gray-700 mt-1">{cat.name}</p>
              </button>
            ))}
          </div>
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

        {/* Receipt Scanner */}
        <div className="mb-4">
          <ReceiptScanner
            onDataExtracted={(data) => {
              if (data.amount) setAmount(data.amount);
              if (data.date) setDate(data.date);
              if (data.text) {
                setDescription((prev) =>
                  prev ? `${prev}\n\nScanned: ${data.text.substring(0, 100)}` : data.text.substring(0, 100)
                );
              }
            }}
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