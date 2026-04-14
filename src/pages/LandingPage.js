import React from 'react';
import { useNavigate } from 'react-router-dom';
import './LandingPage.css';

function LandingPage() {
  const navigate = useNavigate();

  return (
    <div className="landing-page">
      <nav className="navbar">
        <div className="logo">CABevo Ride</div>
        <div className="nav-buttons">
          <button onClick={() => navigate('/customer/login')} className="btn btn-customer">
            Customer
          </button>
          <button onClick={() => navigate('/driver/login')} className="btn btn-driver">
            Driver
          </button>
          <button onClick={() => navigate('/manager/login')} className="btn btn-manager">
            Manager
          </button>
          <button onClick={() => navigate('/admin/login')} className="btn btn-admin">
            Admin
          </button>
        </div>
      </nav>

      <div className="hero-section">
        <div className="hero-content">
          <h1>Your Ride, Your Way</h1>
          <p>Fast, safe, and reliable cab booking at your fingertips</p>
          <button onClick={() => navigate('/customer/login')} className="btn btn-primary btn-large">
            Book a Ride
          </button>
        </div>
      </div>

      <div className="features-section">
        <div className="feature-card">
          <div className="feature-icon">🚗</div>
          <h3>Multiple Vehicle Options</h3>
          <p>Bike, Auto, Mini, Sedan, SUV - Choose what suits you</p>
        </div>
        <div className="feature-card">
          <div className="feature-icon">📍</div>
          <h3>Real-Time Tracking</h3>
          <p>Track your ride in real-time with live location updates</p>
        </div>
        <div className="feature-card">
          <div className="feature-icon">💳</div>
          <h3>Easy Payments</h3>
          <p>Cash, UPI, or Card - Pay your way</p>
        </div>
        <div className="feature-card">
          <div className="feature-icon">⭐</div>
          <h3>Rated Drivers</h3>
          <p>Professional drivers with verified credentials</p>
        </div>
      </div>

      <footer className="footer">
        <p>&copy; 2024 CABevo Ride. All rights reserved.</p>
      </footer>
    </div>
  );
}

export default LandingPage;
