import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axiosInstance from '../utils/axios';
import Navbar from '../components/Navbar';
import ExpenseForm from '../components/ExpenseForm';
import ExpenseList from '../components/ExpenseList';
import ExpenseStats from '../components/ExpenseStats';

const Dashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expenseToEdit, setExpenseToEdit] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const fetchExpenses = async () => {
    try {
      const response = await axiosInstance.get('/expenses');
      setExpenses(response.data.expenses);
    } catch (error) {
      console.error('Failed to fetch expenses:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExpenses();
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleExpenseAdded = () => {
    fetchExpenses();
    setExpenseToEdit(null);
    setShowForm(false);
  };

  const handleEditExpense = (expense) => {
    setExpenseToEdit(expense);
    setShowForm(true);
    // Scroll to form
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-violet-50 to-indigo-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin mx-auto"></div>
          <p className="mt-4 text-purple-600 font-semibold">Loading your expenses...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-violet-50 to-indigo-50">
      <Navbar user={user} onLogout={handleLogout} />

      <div className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">
            Welcome back, <span className="text-purple-600">{user?.email?.split('@')[0]}!</span>
          </h1>
          <p className="text-gray-600">Here's your financial overview</p>
        </div>

        {/* Stats Cards */}
        <ExpenseStats expenses={expenses} />

        {/* Add Expense Button (Mobile) */}
        <button
          onClick={() => setShowForm(!showForm)}
          className="lg:hidden fixed bottom-6 right-6 w-16 h-16 bg-gradient-to-r from-purple-600 to-violet-600 text-white rounded-full shadow-2xl flex items-center justify-center hover:scale-110 transition-transform duration-300 z-50"
        >
          {showForm ? (
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          ) : (
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
            </svg>
          )}
        </button>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-8">
          {/* Left: Expense Form */}
          <div className={`lg:col-span-1 ${showForm ? 'block' : 'hidden lg:block'}`}>
            <ExpenseForm
              onExpenseAdded={handleExpenseAdded}
              expenseToEdit={expenseToEdit}
              onCancelEdit={() => {
                setExpenseToEdit(null);
                setShowForm(false);
              }}
            />
          </div>

          {/* Right: Expense List */}
          <div className="lg:col-span-2">
            <ExpenseList
              expenses={expenses}
              onExpenseDeleted={fetchExpenses}
              onEditExpense={handleEditExpense}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;