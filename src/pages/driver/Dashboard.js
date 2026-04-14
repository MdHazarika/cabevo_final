import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';
import axios from 'axios';
import './Dashboard.css';

function DriverDashboard() {
  const { user, logout } = useAuth();
  const { emit, on, off } = useSocket();
  const navigate = useNavigate();
  const [isOnline, setIsOnline] = useState(false);
  const [currentRide, setCurrentRide] = useState(null);
  const [rideRequests, setRideRequests] = useState([]);
  const [wallet, setWallet] = useState(null);
  const [location, setLocation] = useState({ latitude: '', longitude: '' });

  useEffect(() => {
    if (user) {
      setIsOnline(user.is_online || false);
      fetchWallet();
      fetchActiveRides();
    }

    // Listen for ride requests
    on('ride:request:new', (data) => {
      setRideRequests(prev => [...prev, data]);
    });

    on('ride:status:updated', (data) => {
      if (data.ride.driver_id === user?.id) {
        setCurrentRide(data.ride);
      }
    });

    return () => {
      off('ride:request:new');
      off('ride:status:updated');
    };
  }, [user]);

  const toggleOnlineStatus = async () => {
    try {
      const newStatus = !isOnline;
      await axios.put(`${process.env.REACT_APP_API_URL}/drivers/status`, {
        is_online: newStatus,
        latitude: location.latitude || 0,
        longitude: location.longitude || 0
      });
      setIsOnline(newStatus);

      // Emit socket event
      if (newStatus) {
        emit('driver:connect', { driverId: user?.id });
      } else {
        emit('disconnect');
      }
    } catch (error) {
      console.error('Failed to toggle status:', error);
    }
  };

  const updateLocation = async () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;
          setLocation({ latitude: lat, longitude: lng });

          try {
            await axios.put(`${process.env.REACT_APP_API_URL}/drivers/location`, {
              latitude: lat,
              longitude: lng
            });
            emit('driver:location', { driverId: user?.id, latitude: lat, longitude: lng });
          } catch (error) {
            console.error('Failed to update location:', error);
          }
        },
        (error) => {
          console.error('Geolocation error:', error);
        }
      );
    }
  };

  const fetchWallet = async () => {
    try {
      const response = await axios.get(`${process.env.REACT_APP_API_URL}/drivers/wallet`);
      setWallet(response.data.wallet);
    } catch (error) {
      console.error('Failed to fetch wallet:', error);
    }
  };

  const fetchActiveRides = async () => {
    try {
      const response = await axios.get(`${process.env.REACT_APP_API_URL}/drivers/rides?status=accepted`);
      if (response.data.rides.length > 0) {
        setCurrentRide(response.data.rides[0]);
      }
    } catch (error) {
      console.error('Failed to fetch active rides:', error);
    }
  };

  const acceptRide = async (rideId) => {
    try {
      await axios.post(`${process.env.REACT_APP_API_URL}/rides/${rideId}/accept`);
      setRideRequests(prev => prev.filter(r => r.ride.id !== rideId));
      fetchActiveRides();
    } catch (error) {
      console.error('Failed to accept ride:', error);
    }
  };

  const rejectRide = (rideId) => {
    setRideRequests(prev => prev.filter(r => r.ride.id !== rideId));
  };

  const updateRideStatus = async (status) => {
    try {
      await axios.put(`${process.env.REACT_APP_API_URL}/rides/${currentRide.id}/status`, { status });
      fetchActiveRides();
    } catch (error) {
      console.error('Failed to update ride status:', error);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="driver-dashboard">
      <nav className="dashboard-nav">
        <div className="nav-brand">CABevo Driver</div>
        <div className="nav-menu">
          <button onClick={() => navigate('/driver/dashboard')} className="nav-link active">Dashboard</button>
          <button onClick={() => navigate('/driver/earnings')} className="nav-link">Earnings</button>
          <button onClick={() => navigate('/driver/profile')} className="nav-link">Profile</button>
          <button onClick={handleLogout} className="nav-link logout">Logout</button>
        </div>
      </nav>

      <div className="dashboard-content">
        <div className="driver-header">
          <h1>Welcome, {user?.name || 'Driver'}!</h1>
          <div className="status-toggle">
            <span className={`status-indicator ${isOnline ? 'online' : 'offline'}`}>
              {isOnline ? '🟢 Online' : '🔴 Offline'}
            </span>
            <button onClick={toggleOnlineStatus} className={`btn ${isOnline ? 'btn-danger' : 'btn-success'}`}>
              {isOnline ? 'Go Offline' : 'Go Online'}
            </button>
          </div>
        </div>

        <div className="location-section">
          <button onClick={updateLocation} className="btn btn-secondary">
            📍 Update My Location
          </button>
          {location.latitude && (
            <p>Current: {location.latitude.toFixed(4)}, {location.longitude.toFixed(4)}</p>
          )}
        </div>

        {wallet && (
          <div className="wallet-card">
            <h3>Wallet Balance</h3>
            <p className="balance">₹{wallet.balance.toFixed(2)}</p>
            <p className="note">Minimum balance: ₹150</p>
          </div>
        )}

        {rideRequests.length > 0 && (
          <div className="ride-requests">
            <h2>New Ride Requests</h2>
            {rideRequests.map((request) => (
              <div key={request.ride.id} className="request-card">
                <div className="request-details">
                  <h3>Ride Request</h3>
                  <p><strong>Pickup:</strong> {request.ride.pickup_location}</p>
                  <p><strong>Drop:</strong> {request.ride.drop_location}</p>
                  <p><strong>Fare:</strong> ₹{request.ride.total_fare}</p>
                  <p><strong>Distance:</strong> {request.ride.distance_km?.toFixed(2)} km</p>
                </div>
                <div className="request-actions">
                  <button onClick={() => acceptRide(request.ride.id)} className="btn btn-success">
                    Accept
                  </button>
                  <button onClick={() => rejectRide(request.ride.id)} className="btn btn-danger">
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {currentRide && (
          <div className="active-ride">
            <h2>Active Ride</h2>
            <div className="ride-details">
              <p><strong>Pickup:</strong> {currentRide.pickup_location}</p>
              <p><strong>Drop:</strong> {currentRide.drop_location}</p>
              <p><strong>Status:</strong> {currentRide.status}</p>
              <p><strong>Fare:</strong> ₹{currentRide.total_fare}</p>
              {currentRide.otp && <p><strong>OTP:</strong> {currentRide.otp}</p>}
            </div>
            <div className="ride-actions">
              {currentRide.status === 'accepted' && (
                <button onClick={() => updateRideStatus('arriving')} className="btn btn-primary">
                  I'm Arriving
                </button>
              )}
              {currentRide.status === 'arriving' && (
                <button onClick={() => updateRideStatus('started')} className="btn btn-primary">
                  Start Ride
                </button>
              )}
              {currentRide.status === 'started' && (
                <button onClick={() => updateRideStatus('completed')} className="btn btn-success">
                  Complete Ride
                </button>
              )}
            </div>
          </div>
        )}

        {!currentRide && rideRequests.length === 0 && (
          <div className="no-rides">
            <div className="no-rides-icon">🚗</div>
            <h3>No Active Rides</h3>
            <p>{isOnline ? 'Waiting for ride requests...' : 'Go online to receive ride requests'}</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default DriverDashboard;
