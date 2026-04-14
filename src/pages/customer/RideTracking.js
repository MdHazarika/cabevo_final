import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useSocket } from '../../context/SocketContext';
import './RideTracking.css';

function CustomerRideTracking() {
  const { rideId } = useParams();
  const navigate = useNavigate();
  const { emit, on, off } = useSocket();
  const [ride, setRide] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchRide();

    // Listen for ride status updates
    on('ride:status:updated', (data) => {
      if (data.ride.id === parseInt(rideId)) {
        setRide(data.ride);
      }
    });

    on('ride:accepted', (data) => {
      if (data.ride.id === parseInt(rideId)) {
        setRide(data.ride);
      }
    });

    return () => {
      off('ride:status:updated');
      off('ride:accepted');
    };
  }, [rideId]);

  const fetchRide = async () => {
    try {
      const response = await axios.get(`${process.env.REACT_APP_API_URL}/rides/${rideId}`);
      setRide(response.data.ride);
      setLoading(false);
    } catch (error) {
      setError('Failed to load ride details');
      setLoading(false);
    }
  };

  const cancelRide = async () => {
    if (!window.confirm('Are you sure you want to cancel this ride?')) {
      return;
    }

    try {
      await axios.post(`${process.env.REACT_APP_API_URL}/rides/${rideId}/cancel`, {
        reason: 'Customer cancelled'
      });
      setRide({ ...ride, status: 'cancelled' });
    } catch (error) {
      setError('Failed to cancel ride');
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

  const getStatusText = (status) => {
    const texts = {
      pending: 'Finding Driver',
      accepted: 'Driver Assigned',
      arriving: 'Driver Arriving',
      started: 'Ride in Progress',
      completed: 'Completed',
      cancelled: 'Cancelled'
    };
    return texts[status] || status;
  };

  if (loading) {
    return <div className="loading">Loading ride details...</div>;
  }

  if (error || !ride) {
    return <div className="error">{error || 'Ride not found'}</div>;
  }

  return (
    <div className="tracking-container">
      <nav className="tracking-nav">
        <button onClick={() => navigate('/customer/dashboard')} className="nav-back">← Back</button>
        <h1>Ride Tracking</h1>
      </nav>

      <div className="tracking-content">
        <div className="status-card">
          <div className="status-header">
            <h2>Ride Status</h2>
            <span className="status-badge" style={{ backgroundColor: getStatusColor(ride.status) }}>
              {getStatusText(ride.status)}
            </span>
          </div>

          {ride.status === 'pending' && (
            <div className="searching-animation">
              <div className="spinner"></div>
              <p>Finding nearby drivers...</p>
            </div>
          )}

          {ride.driver_name && (
            <div className="driver-info">
              <div className="driver-avatar">👤</div>
              <div className="driver-details">
                <h3>{ride.driver_name}</h3>
                <p>{ride.vehicle_number}</p>
                <p>⭐ {ride.driver_rating || 'N/A'}</p>
              </div>
              <div className="driver-actions">
                <button className="btn-call">📞 Call</button>
                <button className="btn-chat">💬 Chat</button>
              </div>
            </div>
          )}

          {ride.otp && ride.status !== 'pending' && ride.status !== 'cancelled' && (
            <div className="otp-section">
              <h3>OTP for Ride</h3>
              <div className="otp-code">{ride.otp}</div>
              <p>Share this OTP with your driver</p>
            </div>
          )}
        </div>

        <div className="route-card">
          <h3>Route Details</h3>
          <div className="route-points">
            <div className="route-point pickup">
              <div className="point-icon">🟢</div>
              <div className="point-info">
                <p className="point-label">Pickup</p>
                <p className="point-address">{ride.pickup_location}</p>
              </div>
            </div>
            <div className="route-line"></div>
            <div className="route-point drop">
              <div className="point-icon">🔴</div>
              <div className="point-info">
                <p className="point-label">Drop</p>
                <p className="point-address">{ride.drop_location}</p>
              </div>
            </div>
          </div>

          <div className="route-stats">
            <div className="stat">
              <span className="stat-label">Distance</span>
              <span className="stat-value">{ride.distance_km?.toFixed(2)} km</span>
            </div>
            <div className="stat">
              <span className="stat-label">Duration</span>
              <span className="stat-value">{ride.duration_minutes} min</span>
            </div>
            <div className="stat">
              <span className="stat-label">Fare</span>
              <span className="stat-value">₹{ride.total_fare}</span>
            </div>
          </div>
        </div>

        {ride.status === 'pending' && (
          <button onClick={cancelRide} className="btn btn-danger">
            Cancel Ride
          </button>
        )}

        {ride.status === 'completed' && (
          <div className="completion-card">
            <h3>Ride Completed!</h3>
            <p>Total Fare: ₹{ride.total_fare}</p>
            <button onClick={() => navigate('/customer/history')} className="btn btn-primary">
              View History
            </button>
          </div>
        )}

        {ride.status === 'cancelled' && (
          <div className="cancellation-card">
            <h3>Ride Cancelled</h3>
            <p>{ride.cancellation_reason || 'Ride was cancelled'}</p>
            <button onClick={() => navigate('/customer/book')} className="btn btn-primary">
              Book New Ride
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default CustomerRideTracking;
