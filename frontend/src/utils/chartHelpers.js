import { format, parseISO, startOfMonth, endOfMonth, eachDayOfInterval } from 'date-fns';

// Group expenses by date for daily chart
export const groupByDate = (expenses) => {
  const grouped = expenses.reduce((acc, expense) => {
    const date = expense.date;
    if (!acc[date]) {
      acc[date] = 0;
    }
    acc[date] += parseFloat(expense.amount);
    return acc;
  }, {});

  // Convert to array and sort
  return Object.keys(grouped)
    .map((date) => ({
      date: format(parseISO(date), 'MMM dd'),
      amount: grouped[date],
    }))
    .sort((a, b) => new Date(a.date) - new Date(b.date));
};

// Group expenses by category
export const groupByCategory = (expenses) => {
  const grouped = expenses.reduce((acc, expense) => {
    const category = expense.category;
    if (!acc[category]) {
      acc[category] = 0;
    }
    acc[category] += parseFloat(expense.amount);
    return acc;
  }, {});

  return Object.keys(grouped).map((category) => ({
    category,
    amount: grouped[category],
  }));
};

// Get monthly total for current month
export const getMonthlyTotal = (expenses) => {
  const now = new Date();
  const monthStart = startOfMonth(now);
  const monthEnd = endOfMonth(now);

  return expenses
    .filter((expense) => {
      const expenseDate = parseISO(expense.date);
      return expenseDate >= monthStart && expenseDate <= monthEnd;
    })
    .reduce((sum, expense) => sum + parseFloat(expense.amount), 0);
};