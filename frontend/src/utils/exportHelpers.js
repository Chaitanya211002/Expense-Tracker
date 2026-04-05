import jsPDF from 'jspdf';
import 'jspdf-autotable';

export const exportToPDF = (expenses, userEmail) => {
  const doc = new jsPDF();

  // Title
  doc.setFontSize(18);
  doc.text('Expense Report', 14, 22);

  // User info
  doc.setFontSize(11);
  doc.text(`Generated for: ${userEmail}`, 14, 32);
  doc.text(`Date: ${new Date().toLocaleDateString()}`, 14, 38);

  // Calculate total
  const total = expenses.reduce((sum, exp) => sum + parseFloat(exp.amount), 0);

  // Table data
  const tableData = expenses.map((expense) => [
    new Date(expense.date).toLocaleDateString(),
    expense.category,
    `$${parseFloat(expense.amount).toFixed(2)}`,
    expense.description || '-',
  ]);

  // Add total row
  tableData.push(['', 'TOTAL', `$${total.toFixed(2)}`, '']);

  // Generate table
  doc.autoTable({
    startY: 45,
    head: [['Date', 'Category', 'Amount', 'Description']],
    body: tableData,
    theme: 'grid',
    headStyles: { fillColor: [66, 139, 202] },
    footStyles: { fillColor: [240, 240, 240], textColor: 0, fontStyle: 'bold' },
  });

  // Save
  doc.save(`expenses_${new Date().toISOString().split('T')[0]}.pdf`);
};

export const downloadCSV = async (token) => {
  try {
    const response = await fetch('http://localhost:5000/api/expenses/export/csv', {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `expenses_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  } catch (error) {
    console.error('CSV download failed:', error);
    alert('Failed to download CSV');
  }
};