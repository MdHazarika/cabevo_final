const express = require('express');
const router = express.Router();
const { pool } = require('../config/database');
const { calculateDistance, calculateFare, generateOTP } = require('../utils/helpers');
const { auth, validate, bookRideSchema, updateRideStatusSchema } = require('../middleware/validation');

// Book a ride
router.post('/book', auth, validate(bookRideSchema), async (req, res) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const { pickup_location, pickup_latitude, pickup_longitude, drop_location, drop_latitude, drop_longitude, vehicle_type } = req.body;

    // Calculate distance
    const distanceKm = calculateDistance(pickup_latitude, pickup_longitude, drop_latitude, drop_longitude);
    const durationMinutes = Math.round(distanceKm * 3); // Rough estimate: 3 minutes per km

    // Get pricing settings
    const pricingResult = await client.query('SELECT * FROM pricing_settings WHERE vehicle_type = $1', [vehicle_type]);
    const pricingSettings = {};
    pricingResult.rows.forEach(p => {
      pricingSettings[p.vehicle_type] = p;
    });

    // Calculate fare
    const fare = calculateFare(distanceKm, durationMinutes, vehicle_type, pricingSettings);
    const otp = generateOTP();

    // Create ride
    const result = await client.query(
      `INSERT INTO rides (user_id, pickup_location, pickup_latitude, pickup_longitude, drop_location, drop_latitude, drop_longitude, vehicle_type, distance_km, duration_minutes, base_fare, distance_fare, time_fare, total_fare, otp, status)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, 'pending')
      RETURNING *`,
      [req.user.userId, pickup_location, pickup_latitude, pickup_longitude, drop_location, drop_latitude, drop_longitude, vehicle_type, distanceKm, durationMinutes, fare.base_fare, fare.distance_fare, fare.time_fare, fare.total_fare, otp]
    );

    await client.query('COMMIT');

    // Emit socket event for driver matching
    const io = req.app.get('io');
    io.emit('ride:created', { ride: result.rows[0] });

    res.status(201).json({
      message: 'Ride booked successfully',
      ride: result.rows[0],
      estimated_fare: fare
    });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Book ride error:', error);
    res.status(500).json({ error: 'Server error during ride booking' });
  } finally {
    client.release();
  }
});

// Find nearby drivers
router.get('/nearby-drivers', auth, async (req, res) => {
  try {
    const { latitude, longitude, vehicle_type } = req.query;

    // Search for drivers within 3km, then 6km, then 9km
    const radii = [3, 6, 9];
    let drivers = [];

    for (const radius of radii) {
      const result = await pool.query(
        `SELECT id, name, vehicle_number, vehicle_type, rating, current_latitude, current_longitude,
        SQRT(POW(current_latitude - $1::decimal, 2) + POW(current_longitude - $2::decimal, 2)) * 111 as distance_km
        FROM drivers
        WHERE is_online = true
        AND is_approved = true
        AND vehicle_type = $3
        AND current_latitude IS NOT NULL
        AND current_longitude IS NOT NULL
        HAVING distance_km <= $4
        ORDER BY distance_km ASC
        LIMIT 10`,
        [latitude, longitude, vehicle_type, radius]
      );

      if (result.rows.length > 0) {
        drivers = result.rows;
        break;
      }
    }

    res.json({ drivers, search_radius: drivers.length > 0 ? radii[radii.indexOf(radii.find(r => r >= drivers[0]?.distance_km || 9))] : 9 });
  } catch (error) {
    console.error('Find nearby drivers error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get ride details
router.get('/:id', auth, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT r.*, 
        u.name as user_name, u.phone as user_phone,
        d.name as driver_name, d.phone as driver_phone, d.vehicle_number, d.rating as driver_rating
      FROM rides r
      LEFT JOIN users u ON r.user_id = u.id
      LEFT JOIN drivers d ON r.driver_id = d.id
      WHERE r.id = $1`,
      [req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Ride not found' });
    }

    res.json({ ride: result.rows[0] });
  } catch (error) {
    console.error('Get ride error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Update ride status
router.put('/:id/status', auth, validate(updateRideStatusSchema), async (req, res) => {
  try {
    const { status, cancellation_reason } = req.body;
    const rideId = req.params.id;

    // Get current ride
    const currentRide = await pool.query('SELECT * FROM rides WHERE id = $1', [rideId]);
    if (currentRide.rows.length === 0) {
      return res.status(404).json({ error: 'Ride not found' });
    }

    // Update ride status
    let updateQuery = 'UPDATE rides SET status = $1, updated_at = CURRENT_TIMESTAMP';
    let params = [status];

    if (status === 'cancelled') {
      updateQuery += ', cancellation_reason = $2, cancelled_at = CURRENT_TIMESTAMP';
      params.push(cancellation_reason);
    } else if (status === 'started') {
      updateQuery += ', started_at = CURRENT_TIMESTAMP';
    } else if (status === 'completed') {
      updateQuery += ', completed_at = CURRENT_TIMESTAMP';
    }

    updateQuery += ' WHERE id = $' + (params.length + 1) + ' RETURNING *';
    params.push(rideId);

    const result = await pool.query(updateQuery, params);

    // Emit socket event
    const io = req.app.get('io');
    io.emit('ride:status:updated', { ride: result.rows[0] });

    res.json({ message: 'Ride status updated successfully', ride: result.rows[0] });
  } catch (error) {
    console.error('Update ride status error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Accept ride (for drivers)
router.post('/:id/accept', auth, async (req, res) => {
  try {
    const rideId = req.params.id;

    // Check if ride is still pending
    const ride = await pool.query('SELECT * FROM rides WHERE id = $1 AND status = $2', [rideId, 'pending']);
    if (ride.rows.length === 0) {
      return res.status(400).json({ error: 'Ride is not available' });
    }

    // Update ride with driver
    const result = await pool.query(
      'UPDATE rides SET driver_id = $1, status = $2, updated_at = CURRENT_TIMESTAMP WHERE id = $3 RETURNING *',
      [req.user.userId, 'accepted', rideId]
    );

    // Emit socket event
    const io = req.app.get('io');
    io.emit('ride:accepted', { ride: result.rows[0] });

    res.json({ message: 'Ride accepted successfully', ride: result.rows[0] });
  } catch (error) {
    console.error('Accept ride error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Cancel ride
router.post('/:id/cancel', auth, async (req, res) => {
  try {
    const { reason } = req.body;
    const rideId = req.params.id;

    const result = await pool.query(
      'UPDATE rides SET status = $1, cancellation_reason = $2, cancelled_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP WHERE id = $3 RETURNING *',
      ['cancelled', reason, rideId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Ride not found' });
    }

    // Emit socket event
    const io = req.app.get('io');
    io.emit('ride:cancelled', { ride: result.rows[0] });

    res.json({ message: 'Ride cancelled successfully', ride: result.rows[0] });
  } catch (error) {
    console.error('Cancel ride error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get ride estimate
router.post('/estimate', auth, async (req, res) => {
  try {
    const { pickup_latitude, pickup_longitude, drop_latitude, drop_longitude, vehicle_type } = req.body;

    const distanceKm = calculateDistance(pickup_latitude, pickup_longitude, drop_latitude, drop_longitude);
    const durationMinutes = Math.round(distanceKm * 3);

    const pricingResult = await pool.query('SELECT * FROM pricing_settings WHERE vehicle_type = $1', [vehicle_type]);
    const pricingSettings = {};
    pricingResult.rows.forEach(p => {
      pricingSettings[p.vehicle_type] = p;
    });

    const fare = calculateFare(distanceKm, durationMinutes, vehicle_type, pricingSettings);

    res.json({
      distance: distanceKm,
      duration: durationMinutes,
      fare
    });
  } catch (error) {
    console.error('Get estimate error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
