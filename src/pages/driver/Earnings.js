import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './Earnings.css';

function DriverEarnings() {
  const navigate = useNavigate();
  const [period, setPeriod] = useState('daily');
  const [earnings, setEarnings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchEarnings();
  }, [period]);

  const fetchEarnings = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${process.env.REACT_APP_API_URL}/drivers/earnings?period=${period}`);
      setEarnings(response.data.earnings);
    } catch (error) {
      console.error('Failed to fetch earnings:', error);
    }
    setLoading(false);
  };

  const totalEarnings = earnings.reduce((sum, earning) => sum + parseFloat(earning.earnings || 0), 0);

  return (
    <div className="earnings-container">
      <nav className="earnings-nav">
        <button onClick={() => navigate('/driver/dashboard')} className="nav-back">← Back</button>
        <h1>Earnings</h1>
      </nav>

      <div className="earnings-content">
        <div className="period-selector">
          <button className={`period-btn ${period === 'daily' ? 'active' : ''}`} onClick={() => setPeriod('daily')}>
            Daily
          </button>
          <button className={`period-btn ${period === 'weekly' ? 'active' : ''}`} onClick={() => setPeriod('weekly')}>
            Weekly
          </button>
          <button className={`period-btn ${period === 'monthly' ? 'active' : ''}`} onClick={() => setPeriod('monthly')}>
            Monthly
          </button>
        </div>

        <div className="total-earnings-card">
          <h2>Total Earnings</h2>
          <p className="total-amount">₹{totalEarnings.toFixed(2)}</p>
          <p className="period-label">{period.charAt(0).toUpperCase() + period.slice(1)}</p>
        </div>

        {loading ? (
          <div className="loading">Loading earnings...</div>
        ) : earnings.length === 0 ? (
          <div className="no-earnings">
            <p>No earnings data for this period</p>
          </div>
        ) : (
          <div className="earnings-list">
            <h3>Earnings Breakdown</h3>
            {earnings.map((earning, index) => (
              <div key={index} className="earning-item">
                <div className="earning-date">{earning.date}</div>
                <div className="earning-amount">₹{parseFloat(earning.earnings || 0).toFixed(2)}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default DriverEarnings;
