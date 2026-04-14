const express = require('express');
const router = express.Router();
const { pool } = require('../config/database');
const { hashPassword, comparePassword, calculateDriverRating } = require('../utils/helpers');
const { authDriver, validate, updateProfileSchema } = require('../middleware/validation');

// Get driver profile
router.get('/profile', authDriver, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT id, name, email, phone, vehicle_type, vehicle_number, vehicle_model, profile_photo, rating, total_rides, is_online, is_approved, current_latitude, current_longitude FROM drivers WHERE id = $1',
      [req.user.userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Driver not found' });
    }

    res.json({ driver: result.rows[0] });
  } catch (error) {
    console.error('Get driver profile error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Update driver profile
router.put('/profile', authDriver, async (req, res) => {
  try {
    const { name, email, phone, profile_photo } = req.body;
    
    const result = await pool.query(
      'UPDATE drivers SET name = COALESCE($1, name), email = COALESCE($2, email), phone = COALESCE($3, phone), profile_photo = COALESCE($4, profile_photo), updated_at = CURRENT_TIMESTAMP WHERE id = $5 RETURNING id, name, email, phone, profile_photo',
      [name, email, phone, profile_photo, req.user.userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Driver not found' });
    }

    res.json({ message: 'Profile updated successfully', driver: result.rows[0] });
  } catch (error) {
    console.error('Update driver profile error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Toggle online/offline status
router.put('/status', authDriver, async (req, res) => {
  try {
    const { is_online, latitude, longitude } = req.body;

    const result = await pool.query(
      'UPDATE drivers SET is_online = $1, current_latitude = $2, current_longitude = $3, updated_at = CURRENT_TIMESTAMP WHERE id = $4 RETURNING id, is_online, current_latitude, current_longitude',
      [is_online, latitude, longitude, req.user.userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Driver not found' });
    }

    res.json({ message: 'Status updated successfully', driver: result.rows[0] });
  } catch (error) {
    console.error('Update status error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Update driver location
router.put('/location', authDriver, async (req, res) => {
  try {
    const { latitude, longitude } = req.body;

    const result = await pool.query(
      'UPDATE drivers SET current_latitude = $1, current_longitude = $2, updated_at = CURRENT_TIMESTAMP WHERE id = $3 RETURNING id, current_latitude, current_longitude',
      [latitude, longitude, req.user.userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Driver not found' });
    }

    res.json({ message: 'Location updated successfully', driver: result.rows[0] });
  } catch (error) {
    console.error('Update location error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get driver earnings
router.get('/earnings', authDriver, async (req, res) => {
  try {
    const { period = 'daily' } = req.query;
    let query, params;

    if (period === 'daily') {
      query = `SELECT DATE(p.created_at) as date, SUM(p.amount - p.commission) as earnings
              FROM payments p
              WHERE p.driver_id = $1 AND p.payment_status = 'completed'
              AND DATE(p.created_at) = CURRENT_DATE
              GROUP BY DATE(p.created_at)`;
      params = [req.user.userId];
    } else if (period === 'weekly') {
      query = `SELECT DATE(p.created_at) as date, SUM(p.amount - p.commission) as earnings
              FROM payments p
              WHERE p.driver_id = $1 AND p.payment_status = 'completed'
              AND p.created_at >= CURRENT_DATE - INTERVAL '7 days'
              GROUP BY DATE(p.created_at)`;
      params = [req.user.userId];
    } else if (period === 'monthly') {
      query = `SELECT DATE(p.created_at) as date, SUM(p.amount - p.commission) as earnings
              FROM payments p
              WHERE p.driver_id = $1 AND p.payment_status = 'completed'
              AND p.created_at >= CURRENT_DATE - INTERVAL '30 days'
              GROUP BY DATE(p.created_at)`;
      params = [req.user.userId];
    }

    const result = await pool.query(query, params);

    res.json({ earnings: result.rows });
  } catch (error) {
    console.error('Get earnings error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get driver wallet
router.get('/wallet', authDriver, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM wallets WHERE driver_id = $1',
      [req.user.userId]
    );

    if (result.rows.length === 0) {
      // Create wallet if doesn't exist
      const newWallet = await pool.query(
        'INSERT INTO wallets (driver_id, balance) VALUES ($1, 0) RETURNING *',
        [req.user.userId]
      );
      return res.json({ wallet: newWallet.rows[0] });
    }

    res.json({ wallet: result.rows[0] });
  } catch (error) {
    console.error('Get wallet error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get driver rides
router.get('/rides', authDriver, async (req, res) => {
  try {
    const { status } = req.query;
    let query = `SELECT r.*, u.name as user_name, u.phone as user_phone
                FROM rides r
                LEFT JOIN users u ON r.user_id = u.id
                WHERE r.driver_id = $1`;
    const params = [req.user.userId];

    if (status) {
      query += ' AND r.status = $2';
      params.push(status);
    }

    query += ' ORDER BY r.created_at DESC';

    const result = await pool.query(query, params);

    res.json({ rides: result.rows });
  } catch (error) {
    console.error('Get driver rides error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get driver ratings
router.get('/ratings', authDriver, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT r.*, u.name as user_name
      FROM reviews r
      LEFT JOIN users u ON r.user_id = u.id
      WHERE r.driver_id = $1
      ORDER BY r.created_at DESC`,
      [req.user.userId]
    );

    res.json({ ratings: result.rows });
  } catch (error) {
    console.error('Get ratings error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
