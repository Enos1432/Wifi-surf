// src/pages/CustomerDashboard.js
import React, { useState, useEffect } from 'react';
// useAuth import removed because not used
import { useQuery } from 'react-query';
import axios from '../services/axios';

const fetchAvailable = async () => {
  const res = await axios.get('/tokens/available');
  return res.data.tokens;
};

const CustomerDashboard = () => {
  // const { user } = useAuth(); // not needed
  const [voucher, setVoucher] = useState('');
  const [darkMode, setDarkMode] = useState(false);
  const { data: plans, isLoading, error } = useQuery('availableTokens', fetchAvailable);

  useEffect(() => {
    const savedDarkMode = localStorage.getItem('darkMode') === 'true';
    setDarkMode(savedDarkMode);
    if (savedDarkMode) {
      document.documentElement.classList.add('dark');
    }
  }, []);

  const toggleDarkMode = () => {
    const newMode = !darkMode;
    setDarkMode(newMode);
    localStorage.setItem('darkMode', newMode);
    if (newMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  const checkVoucher = async () => {
    if (!voucher.trim()) {
      alert('Please enter a voucher code');
      return;
    }
    try {
      const res = await axios.post('/tokens/validate', { token: voucher });
      if (res.data.success) {
        const token = res.data.token;
        const expiryDate = token.expiryDate ? new Date(token.expiryDate).toLocaleDateString() : 'No expiry';
        alert(`✅ Voucher Valid!\n\nDuration: ${token.duration} hours\nExpires: ${expiryDate}\nStatus: ${token.status}`);
      }
    } catch (err) {
      alert('❌ Invalid voucher or already expired');
    }
  };

  return (
    <div className={`${darkMode ? 'dark' : ''} min-h-screen ${darkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
      {/* Dark mode toggle */}
      <div className={`flex justify-end p-4 ${darkMode ? 'bg-gray-800' : 'bg-white'}`}>
        <button
          onClick={toggleDarkMode}
          className={`p-2 rounded-full transition-colors ${
            darkMode ? 'bg-gray-700 text-yellow-400' : 'bg-gray-200 text-gray-600'
          }`}
          aria-label="Toggle dark mode"
        >
          {darkMode ? '☀️' : '🌙'}
        </button>
      </div>

      <div className={`py-6 ${darkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
        <div className="max-w-md mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className={`text-2xl font-semibold text-center ${darkMode ? 'text-white' : 'text-gray-900'}`}>Login</h1>
          <div className="mt-4 flex space-x-2">
            <input
              type="text"
              value={voucher}
              onChange={e => setVoucher(e.target.value)}
              placeholder="Enter your voucher code"
              className={`flex-1 border rounded px-3 py-2 ${darkMode ? 'bg-gray-800 text-white border-gray-600' : 'bg-white text-gray-900 border-gray-300'}`}
            />
            <button
              onClick={checkVoucher}
              className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600"
            >Login</button>
          </div>
          <div className="mt-2 text-center">
            <button
              onClick={() => window.location.href = '/voucher-search'}
              className={`underline focus:outline-none ${darkMode ? 'text-blue-400' : 'text-blue-600'}`}
            >
              Already bought? Find My Voucher
            </button>
          </div>
        </div>

        <div className="mt-8 max-w-md mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className={`text-lg font-medium text-center mb-4 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
            📦 Data Bundles
          </h2>
          {isLoading ? (
            <div className={`text-center ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Loading packages...</div>
          ) : error ? (
            <div className="text-center text-red-600">Failed to load packages. Please ensure the backend is running.</div>
          ) : plans && plans.length > 0 ? (
            <div className="space-y-3">
              {plans.map(plan => {
                const displayDuration = 
                  plan.duration === 2 ? '2 hours' :
                  plan.duration === 24 ? '24 hours' :
                  plan.duration === 168 ? '7 days' :
                  plan.duration === 720 ? '30 days' : `${plan.duration}h`;
                
                return (
                  <div key={plan.id} className={`flex justify-between items-center border p-4 rounded ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-300'}`}>
                    <div>
                      <div className={`font-semibold text-sm ${darkMode ? 'text-white' : 'text-gray-900'}`}>{displayDuration}</div>
                      <div className={`text-sm ${darkMode ? 'text-green-400' : 'text-green-600'}`}>UGX {parseInt(plan.price).toLocaleString()}</div>
                    </div>
                    <button
                      onClick={() => window.location.href = '/purchase'}
                      className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600 font-medium"
                    >BUY</button>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className={`text-center ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>No packages available at the moment.</div>
          )}
          
          {/* Powered By */}
          <div className={`mt-8 text-center text-xs ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>
            Powered By <span className="font-semibold text-green-600">mike</span>
          </div>

          {/* Contact Support Section */}
          <div className={`mt-6 text-center text-xs ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
            <div className={`font-medium mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Need help? Contact support:</div>
            <div className={`font-semibold ${darkMode ? 'text-green-400' : 'text-green-600'}`}>
              📞 0742056209 / 0775144976
            </div>
          </div>

          {/* Payment Methods */}
          <div className={`mt-6 text-center text-xs ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
            <div className={`font-medium mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>We accept:</div>
            <div className="flex justify-center gap-4">
              <span className="font-semibold text-red-500">📱 Airtel Money</span>
              <span className="font-semibold text-orange-500">📱 MTN MoMo</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CustomerDashboard;