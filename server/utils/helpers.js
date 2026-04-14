const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Hash password
const hashPassword = async (password) => {
  const salt = await bcrypt.genSalt(10);
  return await bcrypt.hash(password, salt);
};

// Compare password
const comparePassword = async (password, hashedPassword) => {
  return await bcrypt.compare(password, hashedPassword);
};

// Generate JWT token
const generateToken = (userId, role) => {
  return jwt.sign(
    { userId, role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRE || '7d' }
  );
};

// Calculate distance between two coordinates using Haversine formula
const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  const distance = R * c;
  return distance;
};

// Calculate fare based on distance, time, and vehicle type
const calculateFare = (distanceKm, durationMinutes, vehicleType, pricingSettings) => {
  const pricing = pricingSettings[vehicleType] || {
    base_fare: 50,
    per_km_rate: 15,
    per_minute_rate: 2.5
  };

  const baseFare = pricing.base_fare;
  const distanceFare = distanceKm * pricing.per_km_rate;
  const timeFare = durationMinutes * pricing.per_minute_rate;
  const totalFare = baseFare + distanceFare + timeFare;

  return {
    base_fare: baseFare,
    distance_fare: distanceFare,
    time_fare: timeFare,
    total_fare: Math.round(totalFare)
  };
};

// Generate OTP
const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// Format date
const formatDate = (date) => {
  return new Date(date).toISOString();
};

// Calculate driver rating
const calculateDriverRating = (reviews) => {
  if (!reviews || reviews.length === 0) return 0;
  const sum = reviews.reduce((acc, review) => acc + review.rating, 0);
  return (sum / reviews.length).toFixed(2);
};

module.exports = {
  hashPassword,
  comparePassword,
  generateToken,
  calculateDistance,
  calculateFare,
  generateOTP,
  formatDate,
  calculateDriverRating
};
