import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './RideBooking.css';

function CustomerRideBooking() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    pickup_location: '',
    pickup_latitude: '',
    pickup_longitude: '',
    drop_location: '',
    drop_latitude: '',
    drop_longitude: '',
    vehicle_type: 'Mini'
  });
  const [estimate, setEstimate] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const vehicleTypes = [
    { type: 'Bike', icon: '🏍️', baseFare: 30 },
    { type: 'Auto', icon: '🛺', baseFare: 40 },
    { type: 'Mini', icon: '🚗', baseFare: 50 },
    { type: 'Sedan', icon: '🚙', baseFare: 60 },
    { type: 'SUV', icon: '🚙', baseFare: 80 }
  ];

  const handleLocationChange = (field, value) => {
    setFormData({ ...formData, [field]: value });
  };

  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setFormData({
            ...formData,
            pickup_latitude: position.coords.latitude,
            pickup_longitude: position.coords.longitude,
            pickup_location: 'Current Location'
          });
        },
        (error) => {
          setError('Unable to get your location. Please enter manually.');
        }
      );
    } else {
      setError('Geolocation is not supported by your browser.');
    }
  };

  const getEstimate = async () => {
    if (!formData.pickup_latitude || !formData.pickup_longitude || 
        !formData.drop_latitude || !formData.drop_longitude) {
      setError('Please enter both pickup and drop locations');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await axios.post(`${process.env.REACT_APP_API_URL}/rides/estimate`, {
        pickup_latitude: formData.pickup_latitude,
        pickup_longitude: formData.pickup_longitude,
        drop_latitude: formData.drop_latitude,
        drop_longitude: formData.drop_longitude,
        vehicle_type: formData.vehicle_type
      });

      setEstimate(response.data);
    } catch (error) {
      setError('Failed to get estimate. Please try again.');
    }

    setLoading(false);
  };

  const bookRide = async () => {
    if (!estimate) {
      setError('Please get estimate first');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await axios.post(`${process.env.REACT_APP_API_URL}/rides/book`, formData);
      navigate(`/customer/tracking/${response.data.ride.id}`);
    } catch (error) {
      setError(error.response?.data?.error || 'Failed to book ride. Please try again.');
    }

    setLoading(false);
  };

  return (
    <div className="ride-booking-container">
      <nav className="booking-nav">
        <button onClick={() => navigate('/customer/dashboard')} className="nav-back">← Back</button>
        <h1>Book a Ride</h1>
      </nav>

      <div className="booking-content">
        <div className="location-section">
          <div className="location-input">
            <label>Pickup Location</label>
            <div className="input-group">
              <input
                type="text"
                value={formData.pickup_location}
                onChange={(e) => handleLocationChange('pickup_location', e.target.value)}
                placeholder="Enter pickup location"
              />
              <button onClick={getCurrentLocation} className="btn-location">📍</button>
            </div>
          </div>

          <div className="location-input">
            <label>Drop Location</label>
            <input
              type="text"
              value={formData.drop_location}
              onChange={(e) => handleLocationChange('drop_location', e.target.value)}
              placeholder="Enter drop location"
            />
          </div>

          <div className="coordinates-input">
            <div className="coord-group">
              <label>Pickup Lat</label>
              <input
                type="number"
                step="any"
                value={formData.pickup_latitude}
                onChange={(e) => handleLocationChange('pickup_latitude', e.target.value)}
                placeholder="Latitude"
              />
            </div>
            <div className="coord-group">
              <label>Pickup Lng</label>
              <input
                type="number"
                step="any"
                value={formData.pickup_longitude}
                onChange={(e) => handleLocationChange('pickup_longitude', e.target.value)}
                placeholder="Longitude"
              />
            </div>
          </div>

          <div className="coordinates-input">
            <div className="coord-group">
              <label>Drop Lat</label>
              <input
                type="number"
                step="any"
                value={formData.drop_latitude}
                onChange={(e) => handleLocationChange('drop_latitude', e.target.value)}
                placeholder="Latitude"
              />
            </div>
            <div className="coord-group">
              <label>Drop Lng</label>
              <input
                type="number"
                step="any"
                value={formData.drop_longitude}
                onChange={(e) => handleLocationChange('drop_longitude', e.target.value)}
                placeholder="Longitude"
              />
            </div>
          </div>

          <button onClick={getEstimate} className="btn btn-secondary" disabled={loading}>
            {loading ? 'Calculating...' : 'Get Estimate'}
          </button>
        </div>

        {error && <div className="error-message">{error}</div>}

        {estimate && (
          <div className="estimate-section">
            <h2>Estimate</h2>
            <div className="estimate-details">
              <div className="detail-item">
                <span>Distance:</span>
                <span>{estimate.distance.toFixed(2)} km</span>
              </div>
              <div className="detail-item">
                <span>Duration:</span>
                <span>{estimate.duration} min</span>
              </div>
              <div className="detail-item">
                <span>Base Fare:</span>
                <span>₹{estimate.fare.base_fare}</span>
              </div>
              <div className="detail-item">
                <span>Distance Fare:</span>
                <span>₹{estimate.fare.distance_fare.toFixed(2)}</span>
              </div>
              <div className="detail-item">
                <span>Time Fare:</span>
                <span>₹{estimate.fare.time_fare.toFixed(2)}</span>
              </div>
              <div className="detail-item total">
                <span>Total Fare:</span>
                <span>₹{estimate.fare.total_fare}</span>
              </div>
            </div>

            <div className="vehicle-selection">
              <h3>Select Vehicle Type</h3>
              <div className="vehicle-options">
                {vehicleTypes.map((vehicle) => (
                  <div
                    key={vehicle.type}
                    className={`vehicle-option ${formData.vehicle_type === vehicle.type ? 'selected' : ''}`}
                    onClick={() => setFormData({ ...formData, vehicle_type: vehicle.type })}
                  >
                    <span className="vehicle-icon">{vehicle.icon}</span>
                    <span className="vehicle-name">{vehicle.type}</span>
                    <span className="vehicle-price">₹{vehicle.baseFare} base</span>
                  </div>
                ))}
              </div>
            </div>

            <button onClick={bookRide} className="btn btn-primary" disabled={loading}>
              {loading ? 'Booking...' : 'Confirm Booking'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default CustomerRideBooking;
