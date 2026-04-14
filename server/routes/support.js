const express = require('express');
const router = express.Router();
const { pool } = require('../config/database');
const { auth, validate, supportTicketSchema } = require('../middleware/validation');

// Create support ticket
router.post('/tickets', auth, validate(supportTicketSchema), async (req, res) => {
  try {
    const { subject, message, priority } = req.body;

    const result = await pool.query(
      'INSERT INTO support_tickets (user_id, subject, message, priority) VALUES ($1, $2, $3, $4) RETURNING *',
      [req.user.userId, subject, message, priority]
    );

    res.status(201).json({ message: 'Support ticket created successfully', ticket: result.rows[0] });
  } catch (error) {
    console.error('Create support ticket error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get user tickets
router.get('/tickets', auth, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM support_tickets WHERE user_id = $1 ORDER BY created_at DESC',
      [req.user.userId]
    );

    res.json({ tickets: result.rows });
  } catch (error) {
    console.error('Get tickets error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get ticket details
router.get('/tickets/:id', auth, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM support_tickets WHERE id = $1 AND user_id = $2',
      [req.params.id, req.user.userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Ticket not found' });
    }

    res.json({ ticket: result.rows[0] });
  } catch (error) {
    console.error('Get ticket error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Admin: Get all tickets
router.get('/admin/tickets', auth, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT st.*, u.name as user_name, u.email as user_email
      FROM support_tickets st
      LEFT JOIN users u ON st.user_id = u.id
      ORDER BY st.created_at DESC`
    );

    res.json({ tickets: result.rows });
  } catch (error) {
    console.error('Get all tickets error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Admin: Update ticket status
router.put('/admin/tickets/:id', auth, async (req, res) => {
  try {
    const { status, admin_response } = req.body;

    const result = await pool.query(
      'UPDATE support_tickets SET status = $1, admin_response = $2, updated_at = CURRENT_TIMESTAMP WHERE id = $3 RETURNING *',
      [status, admin_response, req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Ticket not found' });
    }

    res.json({ message: 'Ticket updated successfully', ticket: result.rows[0] });
  } catch (error) {
    console.error('Update ticket error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
