import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Save, User, CalendarDays, RefreshCcw, Edit, Trash2, Calculator, ListTodo, Eraser, XCircle, Sparkles, MessageSquare } from 'lucide-react';

// Custom hook for local storage
const useLocalStorage = (key, initialValue) => {
  const [storedValue, setStoredValue] = useState(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.error(`Error reading from localStorage key "${key}":`, error);
      return initialValue;
    }
  });

  const setValue = (value) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      window.localStorage.setItem(key, JSON.stringify(valueToStore));
    } catch (error) {
      console.error(`Error writing to localStorage key "${key}":`, error);
    }
  };
  return [storedValue, setValue];
};

// Custom Confirmation Modal Component
const ConfirmationModal = ({ message, onConfirm, onCancel }) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 animate-fade-in">
      <div className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-sm border-t-4 border-red-500 transform scale-95 animate-scale-in">
        <h3 className="text-xl font-bold text-gray-800 mb-4">Confirm Action</h3>
        <p className="text-gray-700 mb-6">{message}</p>
        <div className="flex justify-end space-x-3">
          <button
            onClick={onCancel}
            className="px-5 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition duration-300 ease-in-out font-medium"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="px-5 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition duration-300 ease-in-out font-medium shadow-md"
          >
            Confirm
          </button>
        </div>
      </div>
    </div>
  );
};

// Payment Advice Modal Component
const PaymentAdviceModal = ({ advice, onClose }) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 animate-fade-in">
      <div className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-md border-t-4 border-[#6699CC] transform scale-95 animate-scale-in">
        <h3 className="text-xl font-bold text-[#6699CC] mb-4 flex items-center">
          <Sparkles className="mr-2 text-yellow-500" size={24} /> Payment Advice
        </h3>
        <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 mb-6 max-h-80 overflow-y-auto text-gray-800">
          <p className="whitespace-pre-wrap">{advice}</p>
        </div>
        <div className="flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-[#6699CC] text-white rounded-lg hover:bg-blue-700 transition duration-300 ease-in-out font-medium shadow-md"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

// Reminder Draft Modal Component
const ReminderDraftModal = ({ draft, onClose }) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 animate-fade-in">
      <div className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-md border-t-4 border-[#8FBC8F] transform scale-95 animate-scale-in">
        <h3 className="text-xl font-bold text-[#6699CC] mb-4 flex items-center">
          <MessageSquare className="mr-2 text-[#8FBC8F]" size={24} /> Draft Reminder
        </h3>
        <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 mb-6 max-h-80 overflow-y-auto text-gray-800">
          <p className="whitespace-pre-wrap">{draft}</p>
        </div>
        <div className="flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-[#6699CC] text-white rounded-lg hover:bg-blue-700 transition duration-300 ease-in-out font-medium shadow-md"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};


const App = () => {
  // State for navigation
  const [page, setPage] = useState('dailyLog'); // 'dailyLog', 'products', 'employeeLedger'

  // Daily Work Log States
  const [currentDate, setCurrentDate] = useState(new Date());
  const [currentEmployeeName, setCurrentEmployeeName] = useState('');
  const [meterValues, setMeterValues] = useState({});
  const [calculatedGrandTotal, setCalculatedGrandTotal] = useState(0);

  // Local Storage States
  const [products, setProducts] = useLocalStorage('wagewise_products', []);
  const [employeeNamesHistory, setEmployeeNamesHistory] = useLocalStorage('wagewise_employee_history', []);
  const [ledgerEntries, setLedgerEntries] = useLocalStorage('wagewise_ledger_entries', []);
  const [dailyLogs, setDailyLogs] = useLocalStorage('wagewise_daily_logs', {}); // Stores meter values per date per employee

  // Product Management States
  const [newProductName, setNewProductName] = useState('');
  const [newProductRate, setNewProductRate] = useState('');
  const [editingProduct, setEditingProduct] = useState(null); // For editing existing products

  // Employee Ledger States
  const [editingLedgerEntry, setEditingLedgerEntry] = useState(null);
  const [editedLedgerName, setEditedLedgerName] = useState('');
  const [editedLedgerTotalWage, setEditedLedgerTotalWage] = useState('');
  const [showPaymentAdviceModal, setShowPaymentAdviceModal] = useState(false);
  const [paymentAdviceText, setPaymentAdviceText] = useState('');
  const [isGeneratingAdvice, setIsGeneratingAdvice] = useState(false);
  const [showReminderDraftModal, setShowReminderDraftModal] = useState(false);
  const [reminderDraftText, setReminderDraftText] = useState('');
  const [isGeneratingReminder, setIsGeneratingReminder] = useState(false);


  // UI Feedback States
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState(''); // 'success', 'error', 'info'
  const [showMessageVisible, setShowMessageVisible] = useState(false);

  // Confirmation Modal States
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [confirmMessage, setConfirmMessage] = useState('');
  const [confirmAction, setConfirmAction] = useState(() => () => {}); // Function to execute on confirm

  // --- Utility Functions ---

  const formatDate = (date, format = 'dd/MM/yyyy') => {
    const d = new Date(date);
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0'); // Month is 0-indexed
    const year = d.getFullYear();

    if (format === 'dd/MM/yyyy') {
      return `<span class="math-inline">\{day\}/</span>{month}/${year}`;
    } else if (format === 'yyyy-MM-dd') {
      return `<span class="math-inline">\{year\}\-</span>{month}-${day}`;
    }
    return date.toString(); // Fallback
  };

  const showMessage = useCallback((msg, type) => {
    setMessage(msg);
    setMessageType(type);
    setShowMessageVisible(true);
    const timer = setTimeout(() => {
      setShowMessageVisible(false);
      setMessage('');
      setMessageType('');
    }, 3000); // Message disappears after 3 seconds
    return () => clearTimeout(timer);
  }, []);

  const handleConfirm = (message, action) => {
    setConfirmMessage(message);
    setConfirmAction(() => action); // Use a function to store the action
    setShowConfirmModal(true);
  };

  const handleCancelConfirm = () => {
    setShowConfirmModal(false);
    setConfirmMessage('');
    setConfirmAction(() => () => {});
  };

  // --- Daily Work Log Logic ---

  // Load daily log data for the selected date and employee
  useEffect(() => {
    const formattedDate = formatDate(currentDate, 'yyyy-MM-dd');
    const employeeDailyLogKey = `<span class="math-inline">\{formattedDate\}\-</span>{currentEmployeeName}`;
    const savedDailyLog = dailyLogs[employeeDailyLogKey];

    if (savedDailyLog) {
      setMeterValues(savedDailyLog.meterValues || {});
      showMessage('Daily record loaded for this date and employee.', 'info');
    } else {
      setMeterValues({}); // Clear if no record found
      // showMessage('No record found for this date and employee.', 'info'); // Avoid spamming
    }
  }, [currentDate, currentEmployeeName, dailyLogs, showMessage]);

  // Calculate total wage in real-time
  useEffect(() => {
    let total = 0;
    products.forEach(product => {
      const meter = parseFloat(meterValues[product.id] || 0);
      const rate = parseFloat(product.rate || 0);
      total += meter * rate;
    });
    setCalculatedGrandTotal(total);
  }, [meterValues, products]);

  const handleMeterValueChange = (productId, value) => {
    setMeterValues(prev => ({ ...prev, [productId]: value }));
  };

  const handleSaveEntries = () => {
    if (!currentEmployeeName.trim()) {
      showMessage('Please enter an employee name.', 'error');
      return;
    }
    if (products.length === 0) {
      showMessage('Please add products first.', 'error');
      return;
    }

    const formattedDate = formatDate(currentDate, 'yyyy-MM-dd');
    const displayDate = formatDate(currentDate, 'dd/MM/yyyy');
    const employeeDailyLogKey = `<span class="math-inline">\{formattedDate\}\-</span>{currentEmployeeName}`;

    // Save daily meter values
    setDailyLogs(prevLogs => ({
      ...prevLogs,
      [employeeDailyLogKey]: {
        meterValues: meterValues,
        calculatedGrandTotal: calculatedGrandTotal,
        employeeName: currentEmployeeName,
        date: formattedDate,
      }
    }));

    // Add/Update entry in Employee Ledger
    setLedgerEntries(prevEntries => {
      const existingIndex = prevEntries.findIndex(
        entry => entry.date === displayDate && entry.name === currentEmployeeName
      );

      if (existingIndex > -1) {
        // Update existing entry
        const updatedEntries = [...prevEntries];
        updatedEntries[existingIndex] = {
          ...updatedEntries[existingIndex],
          totalWage: calculatedGrandTotal,
          lastUpdated: new Date().toISOString()
        };
        return updatedEntries;
      } else {
        // Add new entry
        return [
          ...prevEntries,
          {
            id: Date.now().toString(), // Unique ID for ledger entry
            date: displayDate,
            name: currentEmployeeName,
            totalWage: calculatedGrandTotal,
            advance: 0,
            repay: 0,
            createdAt: new Date().toISOString()
          }
        ];
      }
    });

    // Update employee name history
    setEmployeeNamesHistory(prevHistory => {
      const updatedHistory = new Set(prevHistory);
      updatedHistory.add(currentEmployeeName.trim());
      return Array.from(updatedHistory);
    });

    showMessage('Daily entries and ledger updated successfully!', 'success');
  };

  const handleResetAllMeters = () => {
    setMeterValues({});
    setCalculatedGrandTotal(0);
    showMessage('All meter fields cleared.', 'info');
  };

  // --- Product Management Logic ---

  const handleAddOrUpdateProduct = () => {
    if (!newProductName.trim() || !newProductRate.trim()) {
      showMessage('Product name and rate are required.', 'error');
      return;
    }
    const rate = parseFloat(newProductRate);
    if (isNaN(rate) || rate < 0) {
      showMessage('Rate must be a valid positive number.', 'error');
      return;
    }

    if (editingProduct) {
      // Update existing product
      setProducts(products.map(p =>
        p.id === editingProduct.id
          ? { ...p, name: newProductName.trim(), rate: rate }
          : p
      ));
      setEditingProduct(null);
      showMessage('Product updated successfully!', 'success');
    } else {
      // Add new product
      setProducts([...products, { id: Date.now().toString(), name: newProductName.trim(), rate: rate }]);
      showMessage('Product added successfully!', 'success');
    }
    setNewProductName('');
    setNewProductRate('');
  };

  const handleEditProduct = (product) => {
    setEditingProduct(product);
    setNewProductName(product.name);
    setNewProductRate(product.rate.toString());
  };

  const handleDeleteProduct = (productId) => {
    handleConfirm('Are you sure you want to delete this product? This action cannot be undone.', () => {
      setProducts(products.filter(p => p.id !== productId));
      showMessage('Product deleted successfully!', 'success');
      handleCancelConfirm();
    });
  };

  // --- Employee Ledger Logic ---

  const handleLedgerInputChange = (id, field, value) => {
    setLedgerEntries(prevEntries =>
      prevEntries.map(entry =>
        entry.id === id ? { ...entry, [field]: parseFloat(value) || 0 } : entry
      )
    );
  };

  const calculateBalance = (entry) => {
    const totalWage = parseFloat(entry.totalWage || 0);
    const advance = parseFloat(entry.advance || 0);
    const repay = parseFloat(entry.repay || 0);
    return (totalWage - advance + repay).toFixed(2);
  };

  const handleEditLedgerRow = (entry) => {
    setEditingLedgerEntry(entry.id);
    setEditedLedgerName(entry.name);
    setEditedLedgerTotalWage(entry.totalWage.toString());
  };

  const handleSaveEditedLedgerRow = (id) => {
    const totalWage = parseFloat(editedLedgerTotalWage);
    if (isNaN(totalWage) || totalWage < 0) {
      showMessage('Total Wage must be a valid positive number.', 'error');
      return;
    }

    setLedgerEntries(prevEntries =>
      prevEntries.map(entry =>
        entry.id === id
          ? { ...entry, name: editedLedgerName.trim(), totalWage: totalWage }
          : entry
      )
    );
    setEditingLedgerEntry(null);
    setEditedLedgerName('');
    setEditedLedgerTotalWage('');
    showMessage('Ledger entry updated successfully!', 'success');
  };

  const handleDeleteLedgerRow = (id) => {
    handleConfirm('Are you sure you want to delete this ledger entry? This action cannot be undone.', () => {
      setLedgerEntries(prevEntries => prevEntries.filter(entry => entry.id !== id));
      showMessage('Ledger entry deleted successfully!', 'success');
      handleCancelConfirm();
    });
  };

  const handleClearAllLedgerEntries = () => {
    handleConfirm('Are you sure you want to clear all ledger entries? This action cannot be undone.', () => {
      setLedgerEntries([]);
      showMessage('All ledger entries cleared!', 'success');
      handleCancelConfirm();
    });
  };

  // --- Gemini API Integration: Generate Payment Advice ---
  const handleGeneratePaymentAdvice = async (entry) => {
    setIsGeneratingAdvice(true);
    setPaymentAdviceText('Generating advice...'); // Show loading message

    const prompt = `You are a helpful assistant for a wage calculation app. Generate a concise payment advice message for an employee based on the following details.
Employee Name: ${entry.name}
Date: <span class="math-inline">\{entry\.date\}
Total Wage for the day: ₹{entry.totalWage.toFixed(2)}
Advance received: ₹entry.advance.toFixed(2)Repaymentmade:₹{entry.repay.toFixed(2)}
Current Balance: ₹${calculateBalance(entry)}

Please explain the balance clearly, mentioning the total wage, any advances taken, and any repayments made. Keep it professional and easy to understand. Start with 'Dear ${entry.name},' and end with 'Thank you.'`;

    let chatHistory = [];
    chatHistory.push({ role: "user", parts: [{ text: prompt }] });

    const payload = { contents: chatHistory };
    const apiKey = ""; // Canvas will automatically provide this in runtime
    const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`;

    try {
        const response = await fetch(apiUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        const result = await response.json();

        if (result.candidates && result.candidates.length > 0 &&
            result.candidates[0].content && result.candidates[0].content.parts &&
            result.candidates[0].content.parts.length > 0) {
            const text = result.candidates[0].content.parts[0].text;
            setPaymentAdviceText(text);
        } else {
            setPaymentAdviceText('Failed to generate advice. Please try again.');
            showMessage('Failed to generate payment advice.', 'error');
            console.error('Gemini API response structure unexpected:', result);
        }
    } catch (error) {
        setPaymentAdviceText('Error connecting to the advice generator. Please check your network.');
        showMessage('Error generating payment advice.', 'error');
        console.error('Error calling Gemini API:', error);
    } finally {
        setIsGeneratingAdvice(false);
        setShowPaymentAdviceModal(true); // Always show modal after attempt
    }
  };


  // --- Render Logic (Pages) ---

  const renderDailyLogPage = () => (
    <div className="w-full max-w-4xl bg-white rounded-xl shadow-lg p-6 md:p-8 border-b-4 border-[#6699CC]">
      <h2 className="text-2xl md:text-3xl font-bold text-[#6699CC] mb-6 flex items-center">
        <CalendarDays className="mr-3" size={28} /> Daily Work Log
      </h2>

      {/* Date and Employee Name */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-8">
        <div>
          <label htmlFor="date-picker" className="block text-gray-700 text-sm font-semibold mb-2">Select Date:</label>
          <input
            id="date-picker"
            type="date"
            value={formatDate(currentDate, 'yyyy-MM-dd')}
            onChange={(e) => setCurrentDate(new Date(e.target.value))}
            className="w-full p-3 rounded-lg border border-gray-300 bg-gray-50 text-gray-700 focus:ring-2 focus:ring-[#6699CC] focus:border-transparent transition duration-200"
          />
        </div>
        <div className="relative">
          <label htmlFor="employee-name" className="block text-gray-700 text-sm font-semibold mb-2">Employee Name:</label>
          <input
            id="employee-name"
            type="text"
            value={currentEmployeeName}
            onChange={(e) => setCurrentEmployeeName(e.target.value)}
            placeholder="Enter employee name"
            list="employee-suggestions"
            className="w-full p-3 rounded-lg border border-gray-300 bg-gray-50 text-gray-700 focus:ring-2 focus:ring-[#6699CC] focus:border-transparent transition duration-200"
          />
          <datalist id="employee-suggestions">
            {employeeNamesHistory.map((name, index) => (
              <option key={index} value={name} />
            ))}
          </datalist>
        </div>
      </div>

      {/* Product Input Table */}
      <div className="overflow-x-auto mb-8 border border-gray-200 rounded-xl shadow-sm">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-100">
            <tr>
              <th className="px-5 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">PRODUCT</th>
              <th className="px-5 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">RATE (₹)</th>
              <th className="px-5 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">METER</th>
              <th className="px-5 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">TOTAL (₹)</th>
              <th className="px-5 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">ACTIONS</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-100">
            {products.length === 0 ? (
              <tr>
                <td colSpan="5" className="px-5 py-5 text-center text-gray-500 italic">
                  No products defined. Go to <button onClick={() => setPage('products')} className="text-[#6699CC] hover:underline font-medium">Product Management</button> to add some.
                </td>
              </tr>
            ) : (
              products.map((product, index) => (
                <tr key={product.id} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                  <td className="px-5 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{product.name}</td>
                  <td className="px-5 py-4 whitespace-nowrap text-sm text-gray-600">{product.rate.toFixed(2)}</td>
                  <td className="px-5 py-4 whitespace-nowrap">
                    <input
                      type="number"
                      step="0.01"
                      value={meterValues[product.id] || ''}
                      onChange={(e) => handleMeterValueChange(product.id, e.target.value)}
                      className="w-28 p-2 rounded-md border border-gray-300 bg-white text-gray-800 focus:ring-2 focus:ring-[#6699CC] focus:border-transparent transition duration-200"
                      placeholder="0.00"
                    />
                  </td>
                  <td className="px-5 py-4 whitespace-nowrap text-base text-gray-800 font-semibold">
                    {(parseFloat(meterValues[product.id] || 0) * product.rate).toFixed(2)}
                  </td>
                  <td className="px-5 py-4 whitespace-nowrap">
                    <button
                      onClick={() => setPage('products')}
                      className="text-[#6699CC] hover:text-blue-700 transition duration-200 p-2 rounded-full hover:bg-blue-50"
                      title="Edit Product"
                    >
                      <Edit size={18} />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Grand Total */}
      <div className="text-right text-3xl font-bold text-[#6699CC] mb-8 border-t pt-6 border-gray-200">
        GRAND TOTAL (₹): {calculatedGrandTotal.toFixed(2)}
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row justify-end gap-4">
        <button
          onClick={handleSaveEntries}
          className="flex items-center justify-center px-6 py-3 bg-[#6699CC] text-white rounded-lg hover:bg-blue-700 transition duration-300 ease-in-out shadow-md font-semibold"
        >
          <Save size={20} className="mr-2" /> Save Entries
        </button>
        <button
          onClick={handleResetAllMeters}
          className="flex items-center justify-center px-6 py-3 bg-[#8FBC8F] text-white rounded-lg hover:bg-green-600 transition duration-300 ease-in-out shadow-md font-semibold"
        >
          <RefreshCcw size={20} className="mr-2" /> Reset All Meters
        </button>
      </div>
    </div>
  );

  const renderProductManagementPage = () => (
    <div className="w-full max-w-4xl bg-white rounded-xl shadow-lg p-6 md:p-8 border-b-4 border-[#8FBC8F]">
      <h2 className="text-2xl md:text-3xl font-bold text-[#6699CC] mb-6 flex items-center">
        <ListTodo className="mr-3" size={28} /> Product Management
      </h2>

      {/* Product Creation/Edit Form */}
      <div className="mb-8 p-6 border border-gray-200 rounded-xl bg-gray-50 shadow-sm">
        <h3 className="text-xl font-semibold text-[#6699CC] mb-5">
          {editingProduct ? 'Edit Product' : 'Define New Product'}
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-6">
          <div>
            <label htmlFor="product-name" className="block text-gray-700 text-sm font-semibold mb-2">Product Name:</label>
            <input
              id="product-name"
              type="text"
              value={newProductName}
              onChange={(e) => setNewProductName(e.target.value)}
              placeholder="e.g., Bricks, Cement"
              className="w-full p-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#6699CC] focus:border-transparent transition duration-200"
            />
          </div>
          <div>
            <label htmlFor="product-rate" className="block text-gray-700 text-sm font-semibold mb-2">Rate (₹):</label>
            <input
              id="product-rate"
              type="number"
              step="0.01"
              value={newProductRate}
              onChange={(e) => setNewProductRate(e.target.value)}
              placeholder="e.g., 5.00"
              className="w-full p-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#6699CC] focus:border-transparent transition duration-200"
            />
          </div>
        </div>
        <div className="flex justify-end space-x-3">
          {editingProduct && (
            <button
              onClick={() => {
                setEditingProduct(null);
                setNewProductName('');
                setNewProductRate('');
                showMessage('Edit cancelled.', 'info');
              }}
              className="px-5 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition duration-300 ease-in-out font-medium"
            >
              Cancel Edit
            </button>
          )}
          <button
            onClick={handleAddOrUpdateProduct}
            className="px-5 py-2 bg-[#6699CC] text-white rounded-lg hover:bg-blue-700 transition duration-300 ease-in-out font-medium shadow-md flex items-center"
          >
            {editingProduct ? <Edit size={20} className="mr-2" /> : <Plus size={20} className="mr-2" />}
            {editingProduct ? 'Update Product' : 'Add Product'}
          </button>
        </div>
      </div>

      {/* Product Listing */}
      <div className="overflow-x-auto mb-8 border border-gray-200 rounded-xl shadow-sm">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-100">
            <tr>
              <th className="px-5 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">PRODUCT NAME</th>
              <th className="px-5 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">RATE (₹)</th>
              <th className="px-5 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">ACTIONS</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-100">
            {products.length === 0 ? (
              <tr>
                <td colSpan="3" className="px-5 py-5 text-center text-gray-500 italic">No products defined yet.</td>
              </tr>
            ) : (
              products.map((product, index) => (
                <tr key={product.id} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                  <td className="px-5 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{product.name}</td>
                  <td className="px-5 py-4 whitespace-nowrap text-sm text-gray-600">{product.rate.toFixed(2)}</td>
                  <td className="px-5 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => handleEditProduct(product)}
                        className="text-blue-600 hover:text-blue-800 transition duration-200 p-2 rounded-full hover:bg-blue-50"
                        title="Edit Product"
                      >
                        <Edit size={18} />
                      </button>
                      <button
                        onClick={() => handleDeleteProduct(product.id)}
                        className="text-red-600 hover:text-red-800 transition duration-200 p-2 rounded-full hover:bg-red-50"
                        title="Delete Product"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <button
        onClick={() => setPage('dailyLog')}
        className="mt-8 px-6 py-3 bg-gray-700 text-white rounded-lg hover:bg-gray-800 transition duration-300 ease-in-out shadow-md font-semibold flex items-center"
      >
        <Calculator size={20} className="mr-2" /> Back to Daily Log
      </button>
    </div>
  );

  const renderEmployeeLedgerPage = () => (
    <div className="w-full max-w-4xl bg-white rounded-xl shadow-lg p-6 md:p-8 border-b-4 border-[#8FBC8F]">
      <h2 className="text-2xl md:text-3xl font-bold text-[#6699CC] mb-6 flex items-center">
        <User className="mr-3" size={28} /> Employee Ledger
      </h2>

      <div className="overflow-x-auto mb-8 border border-gray-200 rounded-xl shadow-sm">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-100">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">S/N</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">DATE</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">NAME</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">TOTAL WAGE (₹)</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">ADVANCE (₹)</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">REPAY (₹)</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">BALANCE (₹)</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">ACTIONS</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-100">
            {ledgerEntries.length === 0 ? (
              <tr>
                <td colSpan="8" className="px-5 py-5 text-center text-gray-500 italic">No ledger entries yet. Save entries from Daily Work Log.</td>
              </tr>
            ) : (
              ledgerEntries.map((entry, index) => (
                <tr key={entry.id} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                  <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">{index + 1}</td>
                  <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-600">{entry.date}</td>
                  <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">
                    {editingLedgerEntry === entry.id ? (
                      <input
                        type="text"
                        value={editedLedgerName}
                        onChange={(e) => setEditedLedgerName(e.target.value)}
                        className="w-28 p-1 rounded-md border border-gray-300 focus:ring-1 focus:ring-[#6699CC]"
                      />
                    ) : (
                      entry.name
                    )}
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">
                    {editingLedgerEntry === entry.id ? (
                      <input
                        type="number"
                        step="0.01"
                        value={editedLedgerTotalWage}
                        onChange={(e) => setEditedLedgerTotalWage(e.target.value)}
                        className="w-28 p-1 rounded-md border border-gray-300 focus:ring-1 focus:ring-[#6699CC]"
                      />
                    ) : (
                      entry.totalWage.toFixed(2)
                    )}
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap">
                    <input
                      type="number"
                      step="0.01"
                      value={entry.advance.toFixed(2)}
                      onChange={(e) => handleLedgerInputChange(entry.id, 'advance', e.target.value)}
                      className="w-28 p-1 rounded-md border border-gray-300 focus:ring-1 focus:ring-[#6699CC]"
                    />
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap">
                    <input
                      type="number"
                      step="0.01"
                      value={entry.repay.toFixed(2)}
                      onChange={(e) => handleLedgerInputChange(entry.id, 'repay', e.target.value)}
                      className="w-28 p-1 rounded-md border border-gray-300 focus:ring-1 focus:ring-[#6699CC]"
                    />
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap text-sm font-semibold text-[#6699CC]">
                    {calculateBalance(entry)}
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap text-sm font-medium flex items-center space-x-2">
                    {editingLedgerEntry === entry.id ? (
                      <button
                        onClick={() => handleSaveEditedLedgerRow(entry.id)}
                        className="text-green-600 hover:text-green-700 transition duration-200 p-2 rounded-full hover:bg-green-50"
                        title="Save Changes"
                      >
                        <Save size={18} />
                      </button>
                    ) : (
                      <button
                        onClick={() => handleEditLedgerRow(entry)}
                        className="text-[#6699CC] hover:text-blue-700 transition duration-200 p-2 rounded-full hover:bg-blue-50"
                        title="Edit Entry"
                      >
                        <Edit size={18} />
                      </button>
                    )}
                    <button
                      onClick={() => handleDeleteLedgerRow(entry.id)}
                      className="text-red-500 hover:text-red-700 transition duration-200 p-2 rounded-full hover:bg-red-50"
                      title="Delete Entry"
                    >
                      <Trash2 size={18} />
                    </button>
                    <button
                      onClick={() => handleGeneratePaymentAdvice(entry)}
                      className="text-yellow-500 hover:text-yellow-600 transition duration-200 p-2 rounded-full hover:bg-yellow-50 flex items-center"
                      title="Generate Payment Advice"
                      disabled={isGeneratingAdvice}
                    >
                      {isGeneratingAdvice ? (
                        <span className="animate-spin mr-1">⚙️</span>
                      ) : (
                        <Sparkles size={18} />
                      )}
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="flex flex-col sm:flex-row justify-between items-center mt-8 gap-4">
        <button
          onClick={() => setPage('dailyLog')}
          className="px-6 py-3 bg-gray-700 text-white rounded-lg hover:bg-gray-800 transition duration-300 ease-in-out shadow-md font-semibold flex items-center"
        >
          <Calculator size={20} className="mr-2" /> Back to Daily Log
        </button>
        <button
          onClick={handleClearAllLedgerEntries}
          className="px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition duration-300 ease-in-out shadow-md font-semibold flex items-center"
        >
          <Eraser size={20} className="mr-2" /> Clear All Entries
        </button>
      </div>
    </div>
  );


  return (
    <div className="min-h-screen bg-[#F0F8FF] text-gray-800 font-sans p-4 sm:p-6 flex flex-col items-center">
      {/* Message Display */}
      {message && (
        <div className={`fixed top-4 left-1/2 -translate-x-1/2 px-6 py-3 rounded-lg shadow-xl text-white z-50 transition-opacity duration-300 ${showMessageVisible ? 'opacity-100' : 'opacity-0'} ${messageType === 'success' ? 'bg-green-600' : messageType === 'error' ? 'bg-red-600' : 'bg-blue-600'}`}>
          {message}
        </div>
      )}

      {/* Confirmation Modal */}
      {showConfirmModal && (
        <ConfirmationModal
          message={confirmMessage}
          onConfirm={() => { confirmAction(); }}
          onCancel={handleCancelConfirm}
        />
      )}

      {/* Payment Advice Modal */}
      {showPaymentAdviceModal && (
        <PaymentAdviceModal
          advice={paymentAdviceText}
          onClose={() => setShowPaymentAdviceModal(false)}
        />
      )}

      {/* Header */}
      <header className="w-full max-w-4xl bg-white rounded-xl shadow-lg p-5 mb-8 flex flex-col sm:flex-row justify-between items-center border-b-4 border-[#6699CC]">
        <h1 className="text-2xl sm:text-3xl font-bold text-[#6699CC] mb-4 sm:mb-0">WageWise</h1>
        <nav className="flex flex-wrap justify-center sm:justify-end gap-3 sm:gap-4">
          <button
            onClick={() => setPage('dailyLog')}
            className={`px-4 py-2 rounded-lg font-semibold transition duration-300 ease-in-out shadow-sm
                        ${page === 'dailyLog' ? 'bg-[#6699CC] text-white hover:bg-blue-700' : 'text-gray-700 hover:bg-gray-100'}`}
          >
            Daily Work Log
          </button>
          <button
            onClick={() => setPage('products')}
            className={`px-4 py-2 rounded-lg font-semibold transition duration-300 ease-in-out shadow-sm
                        ${page === 'products' ? 'bg-[#6699CC] text-white hover:bg-blue-700' : 'text-gray-700 hover:bg-gray-100'}`}
          >
            Product Management
          </button>
          <button
            onClick={() => setPage('employeeLedger')}
            className={`px-4 py-2 rounded-lg font-semibold transition duration-300 ease-in-out shadow-sm
                        ${page === 'employeeLedger' ? 'bg-[#6699CC] text-white hover:bg-blue-700' : 'text-gray-700 hover:bg-gray-100'}`}
          >
            Employee Ledger
          </button>
        </nav>
      </header>

      {/* Main Content Area - Conditional Rendering based on page state */}
      <main className="w-full max-w-4xl">
        {page === 'dailyLog' && renderDailyLogPage()}
        {page === 'products' && renderProductManagementPage()}
        {page === 'employeeLedger' && renderEmployeeLedgerPage()}
      </main>
    </div>
  );
};

export default App;
