import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import axios from 'axios';
import './Dashboard.css';

function ManagerDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [recentRides, setRecentRides] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await axios.get(`${process.env.REACT_APP_API_URL}/admin/dashboard/stats`);
      setStats(response.data.stats);
      setRecentRides(response.data.recent_rides);
      setLoading(false);
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  if (loading) {
    return <div className="loading">Loading dashboard...</div>;
  }

  return (
    <div className="manager-dashboard">
      <nav className="dashboard-nav">
        <div className="nav-brand">CABevo Manager</div>
        <div className="nav-menu">
          <button onClick={() => navigate('/manager/dashboard')} className="nav-link active">Dashboard</button>
          <button onClick={handleLogout} className="nav-link logout">Logout</button>
        </div>
      </nav>

      <div className="dashboard-content">
        <div className="dashboard-header">
          <h1>Operations Dashboard</h1>
          <p>Welcome, {user?.name || 'Manager'}</p>
        </div>

        {stats && (
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon">🚗</div>
              <h3>Total Rides</h3>
              <p className="stat-value">{stats.total_rides}</p>
            </div>

            <div className="stat-card">
              <div className="stat-icon">💰</div>
              <h3>Total Revenue</h3>
              <p className="stat-value">₹{stats.total_revenue.toFixed(2)}</p>
            </div>

            <div className="stat-card">
              <div className="stat-icon">🚙</div>
              <h3>Active Drivers</h3>
              <p className="stat-value">{stats.active_drivers}</p>
            </div>

            <div className="stat-card">
              <div className="stat-icon">👥</div>
              <h3>Total Users</h3>
              <p className="stat-value">{stats.total_users}</p>
            </div>

            <div className="stat-card warning">
              <div className="stat-icon">⚠️</div>
              <h3>Pending Approvals</h3>
              <p className="stat-value">{stats.pending_approvals}</p>
            </div>
          </div>
        )}

        <div className="recent-rides-section">
          <h2>Recent Rides</h2>
          {recentRides.length === 0 ? (
            <p className="no-data">No recent rides</p>
          ) : (
            <div className="rides-table">
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>User</th>
                    <th>Driver</th>
                    <th>Status</th>
                    <th>Fare</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {recentRides.map((ride) => (
                    <tr key={ride.id}>
                      <td>#{ride.id}</td>
                      <td>{ride.user_name || 'N/A'}</td>
                      <td>{ride.driver_name || 'N/A'}</td>
                      <td>
                        <span className={`status-badge ${ride.status}`}>
                          {ride.status}
                        </span>
                      </td>
                      <td>₹{ride.total_fare}</td>
                      <td>{new Date(ride.created_at).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default ManagerDashboard;
