// frontend/src/components/Navbar.js
import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { 
  WifiIcon, 
  HomeIcon, 
  CreditCardIcon, 
  KeyIcon,
  UsersIcon,
  ChartBarIcon,
  ArrowRightOnRectangleIcon 
} from '@heroicons/react/24/outline';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const isAdmin = user?.role === 'admin';

  return (
    <nav className="bg-indigo-600">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center">
            <Link to="/" className="flex items-center text-white">
              <WifiIcon className="h-8 w-8" />
              <span className="ml-2 font-bold text-xl">WiFi Seller</span>
            </Link>

            <div className="hidden md:block ml-10">
              <div className="flex items-baseline space-x-4">
                <Link
                  to="/dashboard"
                  className="text-white hover:bg-indigo-500 px-3 py-2 rounded-md text-sm font-medium flex items-center"
                >
                  <HomeIcon className="h-4 w-4 mr-1" />
                  Dashboard
                </Link>

                <Link
                  to="/purchase"
                  className="text-white hover:bg-indigo-500 px-3 py-2 rounded-md text-sm font-medium flex items-center"
                >
                  <CreditCardIcon className="h-4 w-4 mr-1" />
                  Purchase
                </Link>

                <Link
                  to="/activate"
                  className="text-white hover:bg-indigo-500 px-3 py-2 rounded-md text-sm font-medium flex items-center"
                >
                  <KeyIcon className="h-4 w-4 mr-1" />
                  Activate
                </Link>

                {isAdmin && (
                  <>
                    <Link
                      to="/admin/users"
                      className="text-white hover:bg-indigo-500 px-3 py-2 rounded-md text-sm font-medium flex items-center"
                    >
                      <UsersIcon className="h-4 w-4 mr-1" />
                      Users
                    </Link>

                    <Link
                      to="/admin/tokens"
                      className="text-white hover:bg-indigo-500 px-3 py-2 rounded-md text-sm font-medium flex items-center"
                    >
                      <KeyIcon className="h-4 w-4 mr-1" />
                      Tokens
                    </Link>

                    <Link
                      to="/admin/sales"
                      className="text-white hover:bg-indigo-500 px-3 py-2 rounded-md text-sm font-medium flex items-center"
                    >
                      <ChartBarIcon className="h-4 w-4 mr-1" />
                      Sales
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center">
            {user && (
              <>
                <span className="text-white mr-4 text-sm">
                  Welcome, {user.username}
                </span>
                <button
                  onClick={handleLogout}
                  className="text-white hover:bg-indigo-500 px-3 py-2 rounded-md text-sm font-medium flex items-center"
                >
                  <ArrowRightOnRectangleIcon className="h-4 w-4 mr-1" />
                  Logout
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;