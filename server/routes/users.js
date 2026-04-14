const express = require('express');
const router = express.Router();
const { pool } = require('../config/database');
const { hashPassword, comparePassword } = require('../utils/helpers');
const { auth, authCustomer, validate, updateProfileSchema } = require('../middleware/validation');

// Get user profile
router.get('/profile', authCustomer, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT id, name, email, phone, profile_photo, is_verified, created_at FROM users WHERE id = $1',
      [req.user.userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({ user: result.rows[0] });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Update user profile
router.put('/profile', authCustomer, validate(updateProfileSchema), async (req, res) => {
  try {
    const { name, email, phone, profile_photo } = req.body;
    
    const result = await pool.query(
      'UPDATE users SET name = COALESCE($1, name), email = COALESCE($2, email), phone = COALESCE($3, phone), profile_photo = COALESCE($4, profile_photo), updated_at = CURRENT_TIMESTAMP WHERE id = $5 RETURNING id, name, email, phone, profile_photo',
      [name, email, phone, profile_photo, req.user.userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({ message: 'Profile updated successfully', user: result.rows[0] });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Change password
router.put('/password', authCustomer, async (req, res) => {
  try {
    const { current_password, new_password } = req.body;

    // Get current password
    const result = await pool.query(
      'SELECT password FROM users WHERE id = $1',
      [req.user.userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Verify current password
    const isValidPassword = await comparePassword(current_password, result.rows[0].password);
    if (!isValidPassword) {
      return res.status(400).json({ error: 'Current password is incorrect' });
    }

    // Hash new password
    const hashedPassword = await hashPassword(new_password);

    // Update password
    await pool.query(
      'UPDATE users SET password = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2',
      [hashedPassword, req.user.userId]
    );

    res.json({ message: 'Password updated successfully' });
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Saved addresses
router.get('/addresses', authCustomer, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM saved_addresses WHERE user_id = $1 ORDER BY created_at DESC',
      [req.user.userId]
    );

    res.json({ addresses: result.rows });
  } catch (error) {
    console.error('Get addresses error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Add saved address
router.post('/addresses', authCustomer, async (req, res) => {
  try {
    const { label, address, latitude, longitude } = req.body;

    const result = await pool.query(
      'INSERT INTO saved_addresses (user_id, label, address, latitude, longitude) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [req.user.userId, label, address, latitude, longitude]
    );

    res.status(201).json({ message: 'Address saved successfully', address: result.rows[0] });
  } catch (error) {
    console.error('Add address error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Delete saved address
router.delete('/addresses/:id', authCustomer, async (req, res) => {
  try {
    const result = await pool.query(
      'DELETE FROM saved_addresses WHERE id = $1 AND user_id = $2 RETURNING *',
      [req.params.id, req.user.userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Address not found' });
    }

    res.json({ message: 'Address deleted successfully' });
  } catch (error) {
    console.error('Delete address error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get user ride history
router.get('/rides', authCustomer, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT r.*, d.name as driver_name, d.phone as driver_phone, d.vehicle_number, d.rating as driver_rating
      FROM rides r
      LEFT JOIN drivers d ON r.driver_id = d.id
      WHERE r.user_id = $1
      ORDER BY r.created_at DESC`,
      [req.user.userId]
    );

    res.json({ rides: result.rows });
  } catch (error) {
    console.error('Get ride history error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
