import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import './App.css';

// Customer Panel
import CustomerLogin from './pages/customer/Login';
import CustomerRegister from './pages/customer/Register';
import CustomerDashboard from './pages/customer/Dashboard';
import CustomerRideBooking from './pages/customer/RideBooking';
import CustomerRideTracking from './pages/customer/RideTracking';
import CustomerRideHistory from './pages/customer/RideHistory';
import CustomerProfile from './pages/customer/Profile';
import CustomerSupport from './pages/customer/Support';

// Driver Panel
import DriverLogin from './pages/driver/Login';
import DriverRegister from './pages/driver/Register';
import DriverDashboard from './pages/driver/Dashboard';
import DriverEarnings from './pages/driver/Earnings';
import DriverProfile from './pages/driver/Profile';

// Managing Team Panel
import ManagerLogin from './pages/manager/Login';
import ManagerDashboard from './pages/manager/Dashboard';

// Admin Panel
import AdminLogin from './pages/admin/Login';
import AdminDashboard from './pages/admin/Dashboard';

// Landing Page
import LandingPage from './pages/LandingPage';

function App() {
  return (
    <Router>
      <Routes>
        {/* Landing Page */}
        <Route path="/" element={<LandingPage />} />

        {/* Customer Routes */}
        <Route path="/customer/login" element={<CustomerLogin />} />
        <Route path="/customer/register" element={<CustomerRegister />} />
        <Route path="/customer/dashboard" element={<ProtectedRoute role="customer"><CustomerDashboard /></ProtectedRoute>} />
        <Route path="/customer/book" element={<ProtectedRoute role="customer"><CustomerRideBooking /></ProtectedRoute>} />
        <Route path="/customer/tracking/:rideId" element={<ProtectedRoute role="customer"><CustomerRideTracking /></ProtectedRoute>} />
        <Route path="/customer/history" element={<ProtectedRoute role="customer"><CustomerRideHistory /></ProtectedRoute>} />
        <Route path="/customer/profile" element={<ProtectedRoute role="customer"><CustomerProfile /></ProtectedRoute>} />
        <Route path="/customer/support" element={<ProtectedRoute role="customer"><CustomerSupport /></ProtectedRoute>} />

        {/* Driver Routes */}
        <Route path="/driver/login" element={<DriverLogin />} />
        <Route path="/driver/register" element={<DriverRegister />} />
        <Route path="/driver/dashboard" element={<ProtectedRoute role="driver"><DriverDashboard /></ProtectedRoute>} />
        <Route path="/driver/earnings" element={<ProtectedRoute role="driver"><DriverEarnings /></ProtectedRoute>} />
        <Route path="/driver/profile" element={<ProtectedRoute role="driver"><DriverProfile /></ProtectedRoute>} />

        {/* Manager Routes */}
        <Route path="/manager/login" element={<ManagerLogin />} />
        <Route path="/manager/dashboard" element={<ProtectedRoute role="manager"><ManagerDashboard /></ProtectedRoute>} />

        {/* Admin Routes */}
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin/dashboard" element={<ProtectedRoute role="admin"><AdminDashboard /></ProtectedRoute>} />

        {/* Default redirect */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Router>
  );
}

function ProtectedRoute({ role, children }) {
  const { user, loading, role: userRole } = useAuth();

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  if (!user || userRole !== role) {
    return <Navigate to={`/${role}/login`} />;
  }

  return children;
}

export default App;
