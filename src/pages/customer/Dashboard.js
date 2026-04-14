import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import './Dashboard.css';

function CustomerDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="dashboard-container">
      <nav className="dashboard-nav">
        <div className="nav-brand">CABevo Ride</div>
        <div className="nav-menu">
          <button onClick={() => navigate('/customer/dashboard')} className="nav-link active">Dashboard</button>
          <button onClick={() => navigate('/customer/book')} className="nav-link">Book Ride</button>
          <button onClick={() => navigate('/customer/history')} className="nav-link">History</button>
          <button onClick={() => navigate('/customer/profile')} className="nav-link">Profile</button>
          <button onClick={() => navigate('/customer/support')} className="nav-link">Support</button>
          <button onClick={handleLogout} className="nav-link logout">Logout</button>
        </div>
      </nav>

      <div className="dashboard-content">
        <div className="welcome-section">
          <h1>Welcome, {user?.name || 'User'}!</h1>
          <p>Ready to book your next ride?</p>
          <button onClick={() => navigate('/customer/book')} className="btn btn-primary btn-large">
            Book a Ride Now
          </button>
        </div>

        <div className="quick-actions">
          <div className="action-card" onClick={() => navigate('/customer/book')}>
            <div className="action-icon">🚗</div>
            <h3>Book Ride</h3>
            <p>Find a ride near you</p>
          </div>

          <div className="action-card" onClick={() => navigate('/customer/history')}>
            <div className="action-icon">📋</div>
            <h3>Ride History</h3>
            <p>View your past rides</p>
          </div>

          <div className="action-card" onClick={() => navigate('/customer/profile')}>
            <div className="action-icon">👤</div>
            <h3>Profile</h3>
            <p>Manage your account</p>
          </div>

          <div className="action-card" onClick={() => navigate('/customer/support')}>
            <div className="action-icon">💬</div>
            <h3>Support</h3>
            <p>Get help anytime</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CustomerDashboard;
