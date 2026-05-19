const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const http = require('http');
const socketIo = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST', 'OPTIONS'],
    credentials: true,
  },
});

const attackRoutes = require('./routes/attackRoutes');
const authRoutes = require('./routes/authRoutes');
const trafficRoutes = require('./routes/trafficRoutes');
const patientRoutes = require('./routes/patientRoutes');
const dataShareRoutes = require('./routes/dataShareRoutes');

// CORS middleware with explicit options
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  credentials: true,
  optionsSuccessStatus: 200,
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging
app.use((req, res, next) => {
  console.log(`📍 ${req.method} ${req.path}`);
  next();
});

app.get('/', (req, res) => {
  res.json({ message: 'Hospital IDS Backend Running', status: 'online' });
});

// API Routes
app.use('/attack-logs', attackRoutes);
app.use('/auth', authRoutes);
app.use('/traffic', trafficRoutes);
app.use('/patients', patientRoutes);
app.use('/data-share', dataShareRoutes);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'healthy', timestamp: new Date().toISOString() });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('❌ Error:', err.message);
  res.status(500).json({ error: err.message });
});

// WebSocket connection for real-time updates
io.on('connection', (socket) => {
  console.log('🔌 WebSocket connected:', socket.id);

  socket.on('disconnect', () => {
    console.log('🔌 WebSocket disconnected:', socket.id);
  });

  socket.on('subscribe_attacks', () => {
    socket.join('attack_room');
    console.log('📢 Client subscribed to attacks:', socket.id);
  });

  socket.on('subscribe_traffic', () => {
    socket.join('traffic_room');
    console.log('📢 Client subscribed to traffic:', socket.id);
  });
});

// Emit new attacks to all connected clients
global.io = io;

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`✅ Server running on port ${PORT}`);
  console.log(`🌐 http://localhost:${PORT}`);
});
