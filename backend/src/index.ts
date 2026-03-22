import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import cors from 'cors';
import { createServer } from 'http';
import { Server } from 'socket.io';
import { initDatabase } from './config/database';
import { initRedis } from './config/redis';
import { setupSocket } from './socket';
import authRoutes from './routes/auth';
import intelligenceRoutes from './routes/intelligence';
import assetRoutes from './routes/assets';
import alertRoutes from './routes/alerts';
import externalRoutes from './routes/external';

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: ['http://localhost:3000', 'http://localhost:5173'],
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    credentials: true
  }
});

// Middleware
app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:5173'],
  credentials: true
}));
app.use(express.json());

// Make io available to routes
app.set('io', io);

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/intelligence', intelligenceRoutes);
app.use('/api/assets', assetRoutes);
app.use('/api/alerts', alertRoutes);
app.use('/api/external', externalRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Initialize and start server
const PORT = process.env.PORT || 5000;

async function start() {
  try {
    // Initialize database
    initDatabase();
    console.log('✓ Database connected');

    // Initialize Redis
    await initRedis();
    console.log('✓ Redis connected');

    // Setup Socket.io
    setupSocket(io);
    console.log('✓ Socket.io initialized');

    httpServer.listen(PORT, () => {
      console.log(`\n🚀 RAKSHAK Backend running on port ${PORT}`);
      console.log(`   Health check: http://localhost:${PORT}/api/health\n`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    // Start server anyway for development without DB
    httpServer.listen(PORT, () => {
      console.log(`\n🚀 RAKSHAK Backend running on port ${PORT} (limited mode)\n`);
    });
  }
}

start();