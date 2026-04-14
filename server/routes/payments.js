const express = require('express');
const router = express.Router();
const { pool } = require('../config/database');
const { auth, validate, paymentSchema } = require('../middleware/validation');

// Create payment
router.post('/', auth, validate(paymentSchema), async (req, res) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const { ride_id, payment_method, amount } = req.body;

    // Get ride details
    const ride = await client.query('SELECT * FROM rides WHERE id = $1', [ride_id]);
    if (ride.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Ride not found' });
    }

    const rideData = ride.rows[0];

    // Calculate commission (10% of fare)
    const commission = Math.round(rideData.total_fare * 0.10);

    // Create payment record
    const result = await client.query(
      `INSERT INTO payments (ride_id, user_id, driver_id, amount, payment_method, payment_status, commission)
      VALUES ($1, $2, $3, $4, $5, 'completed', $6)
      RETURNING *`,
      [ride_id, rideData.user_id, rideData.driver_id, amount, payment_method, commission]
    );

    // Update driver wallet
    const driverEarning = amount - commission;
    await client.query(
      `INSERT INTO wallets (driver_id, balance)
      VALUES ($1, $2)
      ON CONFLICT (driver_id) DO UPDATE SET balance = wallets.balance + $2`,
      [rideData.driver_id, driverEarning]
    );

    await client.query('COMMIT');

    res.status(201).json({
      message: 'Payment successful',
      payment: result.rows[0],
      driver_earning: driverEarning,
      commission: commission
    });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Payment error:', error);
    res.status(500).json({ error: 'Server error during payment' });
  } finally {
    client.release();
  }
});

// Get payment by ride
router.get('/ride/:ride_id', auth, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM payments WHERE ride_id = $1',
      [req.params.ride_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Payment not found' });
    }

    res.json({ payment: result.rows[0] });
  } catch (error) {
    console.error('Get payment error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get user payment history
router.get('/history', auth, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT p.*, r.pickup_location, r.drop_location, r.created_at as ride_date
      FROM payments p
      LEFT JOIN rides r ON p.ride_id = r.id
      WHERE p.user_id = $1
      ORDER BY p.created_at DESC`,
      [req.user.userId]
    );

    res.json({ payments: result.rows });
  } catch (error) {
    console.error('Get payment history error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Apply coupon
router.post('/coupon', auth, async (req, res) => {
  try {
    const { code, amount } = req.body;

    // Get coupon
    const coupon = await pool.query(
      'SELECT * FROM coupons WHERE code = $1 AND is_active = true AND valid_until > CURRENT_TIMESTAMP',
      [code]
    );

    if (coupon.rows.length === 0) {
      return res.status(404).json({ error: 'Invalid or expired coupon' });
    }

    const couponData = coupon.rows[0];

    // Check usage limit
    if (couponData.usage_limit && couponData.used_count >= couponData.usage_limit) {
      return res.status(400).json({ error: 'Coupon usage limit exceeded' });
    }

    // Check minimum order value
    if (couponData.min_order_value && amount < couponData.min_order_value) {
      return res.status(400).json({ error: `Minimum order value should be ${couponData.min_order_value}` });
    }

    // Calculate discount
    let discount = 0;
    if (couponData.discount_type === 'percentage') {
      discount = Math.round(amount * (couponData.discount_value / 100));
      if (couponData.max_discount && discount > couponData.max_discount) {
        discount = couponData.max_discount;
      }
    } else {
      discount = couponData.discount_value;
    }

    // Update coupon usage count
    await pool.query(
      'UPDATE coupons SET used_count = used_count + 1 WHERE id = $1',
      [couponData.id]
    );

    res.json({
      message: 'Coupon applied successfully',
      discount,
      final_amount: amount - discount
    });
  } catch (error) {
    console.error('Apply coupon error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
