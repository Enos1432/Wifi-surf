import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from 'react-query';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './contexts/AuthContext';
import PrivateRoute from './components/PrivateRoute';
import AdminRoute from './components/AdminRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import CustomerDashboard from './pages/CustomerDashboard';
import AdminDashboard from './pages/AdminDashboard';
import PurchaseToken from './pages/PurchaseToken';
import ActivateToken from './pages/ActivateToken';
import UserManagement from './pages/UserManagement';
import TokenManagement from './pages/TokenManagement';
import SalesReport from './pages/SalesReport';

const queryClient = new QueryClient();

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <Router>
          <div className="min-h-screen bg-gray-50">
            <Toaster position="top-right" />
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              
              <Route path="/dashboard" element={
                <PrivateRoute>
                  <CustomerDashboard />
                </PrivateRoute>
              } />
              
              <Route path="/purchase" element={
                <PrivateRoute>
                  <PurchaseToken />
                </PrivateRoute>
              } />
              
              <Route path="/activate" element={
                <PrivateRoute>
                  <ActivateToken />
                </PrivateRoute>
              } />
              
              <Route path="/admin" element={
                <AdminRoute>
                  <AdminDashboard />
                </AdminRoute>
              } />
              
              <Route path="/admin/users" element={
                <AdminRoute>
                  <UserManagement />
                </AdminRoute>
              } />
              
              <Route path="/admin/tokens" element={
                <AdminRoute>
                  <TokenManagement />
                </AdminRoute>
              } />
              
              <Route path="/admin/sales" element={
                <AdminRoute>
                  <SalesReport />
                </AdminRoute>
              } />
              
              <Route path="/" element={<Navigate to="/dashboard" />} />
            </Routes>
          </div>
        </Router>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;