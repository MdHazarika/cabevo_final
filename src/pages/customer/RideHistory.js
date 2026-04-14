import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './RideHistory.css';

function CustomerRideHistory() {
  const navigate = useNavigate();
  const [rides, setRides] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRideHistory();
  }, []);

  const fetchRideHistory = async () => {
    try {
      const response = await axios.get(`${process.env.REACT_APP_API_URL}/users/rides`);
      setRides(response.data.rides);
      setLoading(false);
    } catch (error) {
      console.error('Failed to fetch ride history:', error);
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: '#f59e0b',
      accepted: '#3b82f6',
      arriving: '#8b5cf6',
      started: '#10b981',
      completed: '#059669',
      cancelled: '#ef4444'
    };
    return colors[status] || '#666';
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return <div className="loading">Loading ride history...</div>;
  }

  return (
    <div className="history-container">
      <nav className="history-nav">
        <button onClick={() => navigate('/customer/dashboard')} className="nav-back">← Back</button>
        <h1>Ride History</h1>
      </nav>

      <div className="history-content">
        {rides.length === 0 ? (
          <div className="no-rides">
            <div className="no-rides-icon">📋</div>
            <h3>No rides yet</h3>
            <p>Book your first ride to get started!</p>
            <button onClick={() => navigate('/customer/book')} className="btn btn-primary">
              Book a Ride
            </button>
          </div>
        ) : (
          <div className="rides-list">
            {rides.map((ride) => (
              <div key={ride.id} className="ride-card">
                <div className="ride-header">
                  <div className="ride-status">
                    <span className="status-badge" style={{ backgroundColor: getStatusColor(ride.status) }}>
                      {ride.status.charAt(0).toUpperCase() + ride.status.slice(1)}
                    </span>
                  </div>
                  <div className="ride-date">{formatDate(ride.created_at)}</div>
                </div>

                <div className="ride-route">
                  <div className="route-point">
                    <span className="point-icon">🟢</span>
                    <span className="point-address">{ride.pickup_location}</span>
                  </div>
                  <div className="route-point">
                    <span className="point-icon">🔴</span>
                    <span className="point-address">{ride.drop_location}</span>
                  </div>
                </div>

                <div className="ride-details">
                  <div className="detail-item">
                    <span className="detail-label">Vehicle:</span>
                    <span className="detail-value">{ride.vehicle_type}</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Distance:</span>
                    <span className="detail-value">{ride.distance_km?.toFixed(2)} km</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Fare:</span>
                    <span className="detail-value">₹{ride.total_fare}</span>
                  </div>
                  {ride.driver_name && (
                    <div className="detail-item">
                      <span className="detail-label">Driver:</span>
                      <span className="detail-value">{ride.driver_name}</span>
                    </div>
                  )}
                </div>

                {ride.status === 'completed' && (
                  <button onClick={() => navigate(`/customer/tracking/${ride.id}`)} className="btn btn-secondary">
                    View Details
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default CustomerRideHistory;
