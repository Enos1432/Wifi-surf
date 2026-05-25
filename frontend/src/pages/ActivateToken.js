// frontend/src/pages/ActivateToken.js
import React, { useState } from 'react';
import { useMutation } from 'react-query';
import axios from '../services/axios';
import toast from 'react-hot-toast';
import { useAuth } from '../contexts/AuthContext';
import { KeyIcon, ComputerDesktopIcon } from '@heroicons/react/24/outline';

const ActivateToken = () => {
  // const { user } = useAuth(); // not used currently
  const [formData, setFormData] = useState({
    token: '',
    macAddress: ''
  });

  const activateMutation = useMutation(
    (data) => axios.post('/tokens/activate', data),
    {
      onSuccess: (response) => {
        toast.success('Token activated successfully!');
        setFormData({ token: '', macAddress: '' });
      },
      onError: (error) => {
        toast.error(error.response?.data?.error || 'Failed to activate token');
      }
    }
  );

  // allow all visitors to activate


  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Validate MAC address format
    const macRegex = /^([0-9A-Fa-f]{2}[:-]){5}([0-9A-Fa-f]{2})$/;
    if (!macRegex.test(formData.macAddress)) {
      toast.error('Please enter a valid MAC address (e.g., 00:1A:2B:3C:4D:5E)');
      return;
    }
    
    activateMutation.mutate(formData);
  };

  const getCurrentMacAddress = async () => {
    // This is a simplified example - in a real app, you'd need a more sophisticated
    // way to get the MAC address, possibly through a browser extension or backend detection
    toast.error('Auto-detection not available in browser. Please enter MAC address manually.');
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md mx-auto">
        <div className="text-center">
          <KeyIcon className="mx-auto h-12 w-12 text-indigo-600" />
          <h2 className="mt-6 text-3xl font-extrabold text-gray-900">
            Activate Your Token
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            Enter your token and device MAC address to activate WiFi access
          </p>
        </div>

        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="rounded-md shadow-sm -space-y-px">
            <div>
              <label htmlFor="token" className="sr-only">
                Token
              </label>
              <input
                id="token"
                name="token"
                type="text"
                required
                className="appearance-none rounded-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-t-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm"
                placeholder="Enter your token (e.g., WIFI-ABC123)"
                value={formData.token}
                onChange={handleChange}
                disabled={activateMutation.isLoading}
              />
            </div>
            <div className="relative">
              <label htmlFor="macAddress" className="sr-only">
                MAC Address
              </label>
              <input
                id="macAddress"
                name="macAddress"
                type="text"
                required
                className="appearance-none rounded-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-b-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm"
                placeholder="MAC Address (e.g., 00:1A:2B:3C:4D:5E)"
                value={formData.macAddress}
                onChange={handleChange}
                disabled={activateMutation.isLoading}
              />
              <button
                type="button"
                onClick={getCurrentMacAddress}
                className="absolute right-2 top-2 text-gray-400 hover:text-gray-600"
                title="Detect MAC address"
              >
                <ComputerDesktopIcon className="h-5 w-5" />
              </button>
            </div>
          </div>

          <div>
            <button
              type="submit"
              disabled={activateMutation.isLoading}
              className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
            >
              {activateMutation.isLoading ? (
                <>
                  <span className="absolute left-0 inset-y-0 flex items-center pl-3">
                    <div className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full"></div>
                  </span>
                  Activating...
                </>
              ) : (
                'Activate Token'
              )}
            </button>
          </div>

          <div className="text-sm text-center text-gray-600">
            <p>Don't have a token? <a href="/purchase" className="font-medium text-indigo-600 hover:text-indigo-500">Purchase one now</a></p>
          </div>
        </form>

        {/* Instructions */}
        <div className="mt-8 bg-white shadow rounded-lg p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">How to find your MAC address:</h3>
          <div className="space-y-4 text-sm text-gray-600">
            <div>
              <p className="font-medium text-gray-700">Windows:</p>
              <p>Open Command Prompt and type: ipconfig /all</p>
              <p>Look for "Physical Address" under your network adapter</p>
            </div>
            <div>
              <p className="font-medium text-gray-700">macOS:</p>
              <p>System Preferences → Network → Advanced → Hardware</p>
            </div>
            <div>
              <p className="font-medium text-gray-700">Linux:</p>
              <p>Terminal: ifconfig | grep ether</p>
            </div>
            <div>
              <p className="font-medium text-gray-700">Android:</p>
              <p>Settings → About Phone → Status → Wi-Fi MAC address</p>
            </div>
            <div>
              <p className="font-medium text-gray-700">iOS:</p>
              <p>Settings → General → About → Wi-Fi Address</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ActivateToken;