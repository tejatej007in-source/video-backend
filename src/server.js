require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const connectDB = require('./config/db');

// Import routes
const authRoutes = require('./routes/auth');
const callRoutes = require('./routes/call');
const userRoutes = require('./routes/user');

// Initialize app
const app = express();
const server = http.createServer(app);

// Connect to MongoDB
connectDB();

// CORS configuration
app.use(cors({
  origin: [
    process.env.WEB_URL || 'http://localhost:3000',
    process.env.MOBILE_URL || 'http://localhost:8081'
  ],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Body parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/calls', callRoutes);
app.use('/api/users', userRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// Root route
app.get('/', (req, res) => {
  res.json({
    message: 'Video Call API',
    version: '1.0.0',
    endpoints: {
      auth: '/api/auth',
      calls: '/api/calls',
      users: '/api/users'
    }
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found.'
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(500).json({
    success: false,
    message: 'Internal server error.'
  });
});

// Initialize Socket.io
const io = new Server(server, {
  cors: {
    origin: [
      process.env.WEB_URL || 'http://localhost:3000',
      process.env.MOBILE_URL || 'http://localhost:8081'
    ],
    methods: ['GET', 'POST']
  }
});

// Socket.io connection handling
io.on('connection', (socket) => {
  console.log(`👤 User connected: ${socket.id}`);
  
  // Join user to their personal room
  socket.on('join', (userId) => {
    socket.join(userId);
    console.log(`📱 User ${userId} joined their room`);
  });
  
  // Handle incoming call
  socket.on('call:initiate', (data) => {
    const { receiverId, call } = data;
    io.to(receiverId).emit('call:incoming', call);
    console.log(`📞 Call initiated to ${receiverId}`);
  });
  
  // Handle call accepted
  socket.on('call:accepted', (data) => {
    const { callerId, call } = data;
    io.to(callerId).emit('call:accepted', call);
    console.log(`✅ Call accepted by ${callerId}`);
  });
  
  // Handle call rejected
  socket.on('call:rejected', (data) => {
    const { callerId, callId } = data;
    io.to(callerId).emit('call:rejected', { callId });
    console.log(`❌ Call rejected`);
  });
  
  // Handle call ended
  socket.on('call:ended', (data) => {
    const { otherUserId, callId } = data;
    io.to(otherUserId).emit('call:ended', { callId });
    console.log(`📴 Call ended`);
  });
  
  // Handle disconnect
  socket.on('disconnect', () => {
    console.log(`👋 User disconnected: ${socket.id}`);
  });
});

// Start server
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📡 Socket.io enabled`);
  console.log(`🌐 API: http://localhost:${PORT}`);
});

module.exports = app;
