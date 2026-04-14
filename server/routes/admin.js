const express = require('express');
const router = express.Router();
const { pool } = require('../config/database');
const { authAdmin, validate, pricingSchema, couponSchema } = require('../middleware/validation');

// Get all users
router.get('/users', authAdmin, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT id, name, email, phone, profile_photo, is_verified, created_at FROM users ORDER BY created_at DESC'
    );

    res.json({ users: result.rows });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get all drivers
router.get('/drivers', authAdmin, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT id, name, email, phone, vehicle_type, vehicle_number, rating, total_rides, is_online, is_approved, created_at FROM drivers ORDER BY created_at DESC'
    );

    res.json({ drivers: result.rows });
  } catch (error) {
    console.error('Get drivers error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Approve driver
router.put('/drivers/:id/approve', authAdmin, async (req, res) => {
  try {
    const result = await pool.query(
      'UPDATE drivers SET is_approved = true, updated_at = CURRENT_TIMESTAMP WHERE id = $1 RETURNING id, name, email, is_approved',
      [req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Driver not found' });
    }

    res.json({ message: 'Driver approved successfully', driver: result.rows[0] });
  } catch (error) {
    console.error('Approve driver error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Reject driver
router.put('/drivers/:id/reject', authAdmin, async (req, res) => {
  try {
    const result = await pool.query(
      'UPDATE drivers SET is_approved = false, updated_at = CURRENT_TIMESTAMP WHERE id = $1 RETURNING id, name, email, is_approved',
      [req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Driver not found' });
    }

    res.json({ message: 'Driver rejected successfully', driver: result.rows[0] });
  } catch (error) {
    console.error('Reject driver error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get all rides
router.get('/rides', authAdmin, async (req, res) => {
  try {
    const { status } = req.query;
    let query = `SELECT r.*, u.name as user_name, d.name as driver_name
                FROM rides r
                LEFT JOIN users u ON r.user_id = u.id
                LEFT JOIN drivers d ON r.driver_id = d.id`;
    const params = [];

    if (status) {
      query += ' WHERE r.status = $1';
      params.push(status);
    }

    query += ' ORDER BY r.created_at DESC';

    const result = await pool.query(query, params);

    res.json({ rides: result.rows });
  } catch (error) {
    console.error('Get rides error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get all payments
router.get('/payments', authAdmin, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT p.*, u.name as user_name, d.name as driver_name
      FROM payments p
      LEFT JOIN users u ON p.user_id = u.id
      LEFT JOIN drivers d ON p.driver_id = d.id
      ORDER BY p.created_at DESC`
    );

    res.json({ payments: result.rows });
  } catch (error) {
    console.error('Get payments error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get pricing settings
router.get('/pricing', authAdmin, async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM pricing_settings ORDER BY vehicle_type');

    res.json({ pricing: result.rows });
  } catch (error) {
    console.error('Get pricing error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Update pricing settings
router.put('/pricing/:id', authAdmin, validate(pricingSchema), async (req, res) => {
  try {
    const { vehicle_type, base_fare, per_km_rate, per_minute_rate } = req.body;

    const result = await pool.query(
      'UPDATE pricing_settings SET vehicle_type = $1, base_fare = $2, per_km_rate = $3, per_minute_rate = $4, updated_at = CURRENT_TIMESTAMP WHERE id = $5 RETURNING *',
      [vehicle_type, base_fare, per_km_rate, per_minute_rate, req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Pricing setting not found' });
    }

    res.json({ message: 'Pricing updated successfully', pricing: result.rows[0] });
  } catch (error) {
    console.error('Update pricing error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get all coupons
router.get('/coupons', authAdmin, async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM coupons ORDER BY created_at DESC');

    res.json({ coupons: result.rows });
  } catch (error) {
    console.error('Get coupons error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Create coupon
router.post('/coupons', authAdmin, validate(couponSchema), async (req, res) => {
  try {
    const { code, description, discount_type, discount_value, min_order_value, max_discount, usage_limit, valid_from, valid_until } = req.body;

    const result = await pool.query(
      `INSERT INTO coupons (code, description, discount_type, discount_value, min_order_value, max_discount, usage_limit, valid_from, valid_until)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING *`,
      [code, description, discount_type, discount_value, min_order_value, max_discount, usage_limit, valid_from, valid_until]
    );

    res.status(201).json({ message: 'Coupon created successfully', coupon: result.rows[0] });
  } catch (error) {
    console.error('Create coupon error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Delete coupon
router.delete('/coupons/:id', authAdmin, async (req, res) => {
  try {
    const result = await pool.query('DELETE FROM coupons WHERE id = $1 RETURNING *', [req.params.id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Coupon not found' });
    }

    res.json({ message: 'Coupon deleted successfully' });
  } catch (error) {
    console.error('Delete coupon error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get dashboard stats
router.get('/dashboard/stats', authAdmin, async (req, res) => {
  try {
    // Total rides
    const totalRides = await pool.query('SELECT COUNT(*) as count FROM rides');
    
    // Total revenue
    const totalRevenue = await pool.query('SELECT SUM(amount) as total FROM payments WHERE payment_status = $1', ['completed']);
    
    // Active drivers
    const activeDrivers = await pool.query('SELECT COUNT(*) as count FROM drivers WHERE is_online = true AND is_approved = true');
    
    // Total users
    const totalUsers = await pool.query('SELECT COUNT(*) as count FROM users');
    
    // Pending driver approvals
    const pendingApprovals = await pool.query('SELECT COUNT(*) as count FROM drivers WHERE is_approved = false');

    // Recent rides
    const recentRides = await pool.query(
      `SELECT r.*, u.name as user_name, d.name as driver_name
      FROM rides r
      LEFT JOIN users u ON r.user_id = u.id
      LEFT JOIN drivers d ON r.driver_id = d.id
      ORDER BY r.created_at DESC
      LIMIT 10`
    );

    res.json({
      stats: {
        total_rides: parseInt(totalRides.rows[0].count),
        total_revenue: parseFloat(totalRevenue.rows[0].total) || 0,
        active_drivers: parseInt(activeDrivers.rows[0].count),
        total_users: parseInt(totalUsers.rows[0].count),
        pending_approvals: parseInt(pendingApprovals.rows[0].count)
      },
      recent_rides: recentRides.rows
    });
  } catch (error) {
    console.error('Get dashboard stats error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
