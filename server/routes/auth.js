const express = require('express');
const router = express.Router();
const { pool } = require('../config/database');
const { hashPassword, comparePassword, generateToken, generateOTP } = require('../utils/helpers');
const { validate, registerSchema, loginSchema, driverRegisterSchema } = require('../middleware/validation');

// Customer Registration
router.post('/register', validate(registerSchema), async (req, res) => {
  try {
    const { name, email, phone, password } = req.body;

    // Check if user already exists
    const existingUser = await pool.query(
      'SELECT id FROM users WHERE email = $1 OR phone = $2',
      [email, phone]
    );

    if (existingUser.rows.length > 0) {
      return res.status(400).json({ error: 'User already exists with this email or phone' });
    }

    // Hash password
    const hashedPassword = await hashPassword(password);

    // Insert user
    const result = await pool.query(
      'INSERT INTO users (name, email, phone, password) VALUES ($1, $2, $3, $4) RETURNING id, name, email, phone',
      [name, email, phone, hashedPassword]
    );

    const user = result.rows[0];
    const token = generateToken(user.id, 'customer');

    res.status(201).json({
      message: 'Registration successful',
      user: { id: user.id, name: user.name, email: user.email, phone: user.phone },
      token
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Server error during registration' });
  }
});

// Customer Login
router.post('/login', validate(loginSchema), async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user
    const result = await pool.query(
      'SELECT * FROM users WHERE email = $1',
      [email]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const user = result.rows[0];

    // Verify password
    const isValidPassword = await comparePassword(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = generateToken(user.id, 'customer');

    res.json({
      message: 'Login successful',
      user: { id: user.id, name: user.name, email: user.email, phone: user.phone, profile_photo: user.profile_photo },
      token
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Server error during login' });
  }
});

// Driver Registration
router.post('/driver/register', validate(driverRegisterSchema), async (req, res) => {
  try {
    const { name, email, phone, password, license_number, license_photo, rc_number, rc_photo,
      insurance_number, insurance_photo, id_proof_number, id_proof_photo, vehicle_type,
      vehicle_number, vehicle_model } = req.body;

    // Check if driver already exists
    const existingDriver = await pool.query(
      'SELECT id FROM drivers WHERE email = $1 OR phone = $2',
      [email, phone]
    );

    if (existingDriver.rows.length > 0) {
      return res.status(400).json({ error: 'Driver already exists with this email or phone' });
    }

    // Hash password
    const hashedPassword = await hashPassword(password);

    // Insert driver
    const result = await pool.query(
      `INSERT INTO drivers (name, email, phone, password, license_number, license_photo, rc_number, rc_photo,
        insurance_number, insurance_photo, id_proof_number, id_proof_photo, vehicle_type, vehicle_number, vehicle_model)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)
      RETURNING id, name, email, phone, vehicle_type, vehicle_number`,
      [name, email, phone, hashedPassword, license_number, license_photo, rc_number, rc_photo,
        insurance_number, insurance_photo, id_proof_number, id_proof_photo, vehicle_type, vehicle_number, vehicle_model]
    );

    const driver = result.rows[0];
    const token = generateToken(driver.id, 'driver');

    res.status(201).json({
      message: 'Driver registration successful. Waiting for admin approval.',
      driver: { id: driver.id, name: driver.name, email: driver.email, phone: driver.phone, vehicle_type: driver.vehicle_type, vehicle_number: driver.vehicle_number },
      token
    });
  } catch (error) {
    console.error('Driver registration error:', error);
    res.status(500).json({ error: 'Server error during driver registration' });
  }
});

// Driver Login
router.post('/driver/login', validate(loginSchema), async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find driver
    const result = await pool.query(
      'SELECT * FROM drivers WHERE email = $1',
      [email]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const driver = result.rows[0];

    // Check if driver is approved
    if (!driver.is_approved) {
      return res.status(403).json({ error: 'Driver account not approved yet' });
    }

    // Verify password
    const isValidPassword = await comparePassword(password, driver.password);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = generateToken(driver.id, 'driver');

    res.json({
      message: 'Login successful',
      driver: { id: driver.id, name: driver.name, email: driver.email, phone: driver.phone, vehicle_type: driver.vehicle_type, vehicle_number: driver.vehicle_number, rating: driver.rating, is_online: driver.is_online },
      token
    });
  } catch (error) {
    console.error('Driver login error:', error);
    res.status(500).json({ error: 'Server error during login' });
  }
});

// Admin Login (hardcoded for demo)
router.post('/admin/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Demo admin credentials
    if (email === 'admin@cabevo.com' && password === 'admin123') {
      const token = generateToken(0, 'admin');
      return res.json({
        message: 'Admin login successful',
        user: { id: 0, name: 'Admin', email: 'admin@cabevo.com', role: 'admin' },
        token
      });
    }

    // Demo manager credentials
    if (email === 'manager@cabevo.com' && password === 'manager123') {
      const token = generateToken(1, 'manager');
      return res.json({
        message: 'Manager login successful',
        user: { id: 1, name: 'Manager', email: 'manager@cabevo.com', role: 'manager' },
        token
      });
    }

    res.status(401).json({ error: 'Invalid credentials' });
  } catch (error) {
    console.error('Admin login error:', error);
    res.status(500).json({ error: 'Server error during login' });
  }
});

// Generate OTP (simulation)
router.post('/otp/generate', async (req, res) => {
  try {
    const { phone } = req.body;
    const otp = generateOTP();
    
    // In production, send OTP via SMS
    // For demo, just return the OTP
    res.json({ message: 'OTP generated successfully', otp });
  } catch (error) {
    console.error('OTP generation error:', error);
    res.status(500).json({ error: 'Server error during OTP generation' });
  }
});

// Verify OTP (simulation)
router.post('/otp/verify', async (req, res) => {
  try {
    const { phone, otp } = req.body;
    
    // In production, verify OTP from database
    // For demo, just accept any 6-digit OTP
    if (otp.length === 6) {
      res.json({ message: 'OTP verified successfully' });
    } else {
      res.status(400).json({ error: 'Invalid OTP' });
    }
  } catch (error) {
    console.error('OTP verification error:', error);
    res.status(500).json({ error: 'Server error during OTP verification' });
  }
});

module.exports = router;
