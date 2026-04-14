require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const http = require('http');
const { Server } = require('socket.io');

// Import routes
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const driverRoutes = require('./routes/drivers');
const rideRoutes = require('./routes/rides');
const paymentRoutes = require('./routes/payments');
const adminRoutes = require('./routes/admin');
const supportRoutes = require('./routes/support');

// Import database
const { pool } = require('./config/database');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:3000',
    methods: ['GET', 'POST', 'PUT', 'DELETE']
  }
});

// Make io accessible to routes
app.set('io', io);

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
app.use('/api/', limiter);

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/drivers', driverRoutes);
app.use('/api/rides', rideRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/support', supportRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'CABevo Server is running' });
});

// Socket.io connection handling
const connectedUsers = new Map();
const connectedDrivers = new Map();

io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);

  socket.on('user:connect', (data) => {
    connectedUsers.set(data.userId, socket.id);
    console.log('User connected:', data.userId);
  });

  socket.on('driver:connect', (data) => {
    connectedDrivers.set(data.driverId, socket.id);
    console.log('Driver connected:', data.driverId);
  });

  socket.on('driver:location', (data) => {
    // Broadcast driver location to relevant users
    io.emit('driver:location:update', data);
  });

  socket.on('ride:status:update', (data) => {
    // Broadcast ride status updates
    io.emit('ride:status:changed', data);
  });

  socket.on('ride:request', (data) => {
    // Send ride request to specific driver
    const driverSocketId = connectedDrivers.get(data.driverId);
    if (driverSocketId) {
      io.to(driverSocketId).emit('ride:request:new', data);
    }
  });

  socket.on('ride:response', (data) => {
    // Send driver response to user
    const userSocketId = connectedUsers.get(data.userId);
    if (userSocketId) {
      io.to(userSocketId).emit('ride:response:received', data);
    }
  });

  socket.on('disconnect', () => {
    // Remove from connected users/drivers
    for (const [userId, socketId] of connectedUsers.entries()) {
      if (socketId === socket.id) {
        connectedUsers.delete(userId);
        console.log('User disconnected:', userId);
        break;
      }
    }
    for (const [driverId, socketId] of connectedDrivers.entries()) {
      if (socketId === socket.id) {
        connectedDrivers.delete(driverId);
        console.log('Driver disconnected:', driverId);
        break;
      }
    }
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

module.exports = { app, io };
