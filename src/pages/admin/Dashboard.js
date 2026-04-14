import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import axios from 'axios';
import './Dashboard.css';

function AdminDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [rides, setRides] = useState([]);
  const [pricing, setPricing] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (activeTab === 'overview') fetchDashboardData();
    if (activeTab === 'users') fetchUsers();
    if (activeTab === 'drivers') fetchDrivers();
    if (activeTab === 'rides') fetchRides();
    if (activeTab === 'pricing') fetchPricing();
    if (activeTab === 'coupons') fetchCoupons();
  }, [activeTab]);

  const fetchDashboardData = async () => {
    try {
      const response = await axios.get(`${process.env.REACT_APP_API_URL}/admin/dashboard/stats`);
      setStats(response.data.stats);
      setLoading(false);
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      const response = await axios.get(`${process.env.REACT_APP_API_URL}/admin/users`);
      setUsers(response.data.users);
      setLoading(false);
    } catch (error) {
      console.error('Failed to fetch users:', error);
      setLoading(false);
    }
  };

  const fetchDrivers = async () => {
    try {
      const response = await axios.get(`${process.env.REACT_APP_API_URL}/admin/drivers`);
      setDrivers(response.data.drivers);
      setLoading(false);
    } catch (error) {
      console.error('Failed to fetch drivers:', error);
      setLoading(false);
    }
  };

  const fetchRides = async () => {
    try {
      const response = await axios.get(`${process.env.REACT_APP_API_URL}/admin/rides`);
      setRides(response.data.rides);
      setLoading(false);
    } catch (error) {
      console.error('Failed to fetch rides:', error);
      setLoading(false);
    }
  };

  const fetchPricing = async () => {
    try {
      const response = await axios.get(`${process.env.REACT_APP_API_URL}/admin/pricing`);
      setPricing(response.data.pricing);
      setLoading(false);
    } catch (error) {
      console.error('Failed to fetch pricing:', error);
      setLoading(false);
    }
  };

  const fetchCoupons = async () => {
    try {
      const response = await axios.get(`${process.env.REACT_APP_API_URL}/admin/coupons`);
      setCoupons(response.data.coupons);
      setLoading(false);
    } catch (error) {
      console.error('Failed to fetch coupons:', error);
      setLoading(false);
    }
  };

  const approveDriver = async (driverId) => {
    try {
      await axios.put(`${process.env.REACT_APP_API_URL}/admin/drivers/${driverId}/approve`);
      fetchDrivers();
    } catch (error) {
      console.error('Failed to approve driver:', error);
    }
  };

  const rejectDriver = async (driverId) => {
    try {
      await axios.put(`${process.env.REACT_APP_API_URL}/admin/drivers/${driverId}/reject`);
      fetchDrivers();
    } catch (error) {
      console.error('Failed to reject driver:', error);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <div className="admin-dashboard">
      <nav className="dashboard-nav">
        <div className="nav-brand">CABevo Admin</div>
        <div className="nav-menu">
          <button onClick={() => setActiveTab('overview')} className={`nav-link ${activeTab === 'overview' ? 'active' : ''}`}>Overview</button>
          <button onClick={() => setActiveTab('users')} className={`nav-link ${activeTab === 'users' ? 'active' : ''}`}>Users</button>
          <button onClick={() => setActiveTab('drivers')} className={`nav-link ${activeTab === 'drivers' ? 'active' : ''}`}>Drivers</button>
          <button onClick={() => setActiveTab('rides')} className={`nav-link ${activeTab === 'rides' ? 'active' : ''}`}>Rides</button>
          <button onClick={() => setActiveTab('pricing')} className={`nav-link ${activeTab === 'pricing' ? 'active' : ''}`}>Pricing</button>
          <button onClick={() => setActiveTab('coupons')} className={`nav-link ${activeTab === 'coupons' ? 'active' : ''}`}>Coupons</button>
          <button onClick={handleLogout} className="nav-link logout">Logout</button>
        </div>
      </nav>

      <div className="dashboard-content">
        {activeTab === 'overview' && stats && (
          <div>
            <h1>Overview</h1>
            <div className="stats-grid">
              <div className="stat-card">
                <h3>Total Rides</h3>
                <p className="stat-value">{stats.total_rides}</p>
              </div>
              <div className="stat-card">
                <h3>Total Revenue</h3>
                <p className="stat-value">₹{stats.total_revenue.toFixed(2)}</p>
              </div>
              <div className="stat-card">
                <h3>Active Drivers</h3>
                <p className="stat-value">{stats.active_drivers}</p>
              </div>
              <div className="stat-card">
                <h3>Total Users</h3>
                <p className="stat-value">{stats.total_users}</p>
              </div>
              <div className="stat-card warning">
                <h3>Pending Approvals</h3>
                <p className="stat-value">{stats.pending_approvals}</p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'users' && (
          <div>
            <h1>Users</h1>
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Verified</th>
                    <th>Joined</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr key={user.id}>
                      <td>{user.id}</td>
                      <td>{user.name}</td>
                      <td>{user.email}</td>
                      <td>{user.phone}</td>
                      <td>{user.is_verified ? '✅' : '❌'}</td>
                      <td>{new Date(user.created_at).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'drivers' && (
          <div>
            <h1>Drivers</h1>
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Vehicle</th>
                    <th>Rating</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {drivers.map((driver) => (
                    <tr key={driver.id}>
                      <td>{driver.id}</td>
                      <td>{driver.name}</td>
                      <td>{driver.email}</td>
                      <td>{driver.vehicle_type} - {driver.vehicle_number}</td>
                      <td>⭐ {driver.rating || 'N/A'}</td>
                      <td>{driver.is_approved ? '✅ Approved' : '⏳ Pending'}</td>
                      <td>
                        {!driver.is_approved && (
                          <>
                            <button onClick={() => approveDriver(driver.id)} className="btn-sm btn-success">Approve</button>
                            <button onClick={() => rejectDriver(driver.id)} className="btn-sm btn-danger">Reject</button>
                          </>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'rides' && (
          <div>
            <h1>Rides</h1>
            <div className="table-container">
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
                  {rides.map((ride) => (
                    <tr key={ride.id}>
                      <td>#{ride.id}</td>
                      <td>{ride.user_name || 'N/A'}</td>
                      <td>{ride.driver_name || 'N/A'}</td>
                      <td><span className={`status-badge ${ride.status}`}>{ride.status}</span></td>
                      <td>₹{ride.total_fare}</td>
                      <td>{new Date(ride.created_at).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'pricing' && (
          <div>
            <h1>Pricing Settings</h1>
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Vehicle Type</th>
                    <th>Base Fare</th>
                    <th>Per KM</th>
                    <th>Per Minute</th>
                  </tr>
                </thead>
                <tbody>
                  {pricing.map((price) => (
                    <tr key={price.id}>
                      <td>{price.vehicle_type}</td>
                      <td>₹{price.base_fare}</td>
                      <td>₹{price.per_km_rate}</td>
                      <td>₹{price.per_minute_rate}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'coupons' && (
          <div>
            <h1>Coupons</h1>
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Code</th>
                    <th>Description</th>
                    <th>Discount</th>
                    <th>Type</th>
                    <th>Used</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {coupons.map((coupon) => (
                    <tr key={coupon.id}>
                      <td>{coupon.code}</td>
                      <td>{coupon.description || '-'}</td>
                      <td>{coupon.discount_value}</td>
                      <td>{coupon.discount_type}</td>
                      <td>{coupon.used_count}/{coupon.usage_limit || '∞'}</td>
                      <td>{coupon.is_active ? '✅ Active' : '❌ Inactive'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminDashboard;
