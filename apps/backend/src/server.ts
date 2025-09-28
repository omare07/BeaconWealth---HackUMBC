import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import morgan from 'morgan';
import { createServer } from 'http';
import { Server } from 'socket.io';
import dotenv from 'dotenv';

import { errorHandler } from './shared/middleware/errorHandler.js';
import { notFoundHandler } from './shared/middleware/notFoundHandler.js';
import { rateLimiter } from './shared/middleware/rateLimiter.js';
import { connectDatabase } from './shared/services/database.js';
import { authRoutes } from './modules/auth/routes/index.js';
import { tutorRoutes } from './modules/tutor/routes/index.js';
import { demoTutorRoutes } from './modules/tutor/routes/demo.js';
import { explorerRoutes } from './modules/explorer/routes/index.js';
import { simulatorRoutes } from './modules/simulator/routes/index.js';
import portfolioLabRoutes from './modules/portfolio-lab/routes/index.js';
import { quizArenaRoutes } from './modules/quiz-arena/routes/index.js';
import { demoController } from './shared/controllers/demoController.js';
import { logger } from './shared/utils/logger.js';
import { setupQuizWebSocket } from './modules/quiz-arena/websocket/quizWebSocketHandler.js';

// Load environment variables
dotenv.config();

const app = express();
const server = createServer(app);
const io = new Server(server, {
  cors: {
    origin: [process.env.CORS_ORIGIN || 'http://localhost:3002', 'http://localhost:3000', 'http://localhost:3001'],
    methods: ['GET', 'POST'],
    credentials: true,
  },
});

const PORT = process.env.PORT || 3001;

// Security middleware
app.use(helmet());
app.use(cors({
  origin: [process.env.CORS_ORIGIN || 'http://localhost:3002', 'http://localhost:3000', 'http://localhost:3001'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  optionsSuccessStatus: 200, // Some legacy browsers choke on 204
}));

// General middleware
app.use(compression());
app.use(morgan('combined', { stream: { write: (message) => logger.info(message.trim()) } }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Rate limiting
app.use(rateLimiter);

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'development',
  });
});

// Demo routes (for development/testing)
app.get('/api/demo-seed', demoController.getDemoData);
app.post('/api/demo-seed', demoController.seedDemoData);
app.post('/api/demo-reset', demoController.resetDemoData);

// Demo API routes (no authentication required)
app.use('/api/demo/tutor', demoTutorRoutes);

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/tutor', tutorRoutes);
app.use('/api/explorer', explorerRoutes);
app.use('/api/simulator', simulatorRoutes);
app.use('/api/portfolio-lab', portfolioLabRoutes);
app.use('/api/quiz-arena', quizArenaRoutes);

// WebSocket setup for Quiz Arena
setupQuizWebSocket(io);

// Error handling middleware
app.use(notFoundHandler);
app.use(errorHandler);

// Start server
server.listen(PORT, async () => {
  try {
    // Try to connect to database (non-blocking)
    const dbConnected = await connectDatabase();
    
    logger.info(`🚀 BeaconWealth API Server running on port ${PORT}`);
    logger.info(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
    logger.info(`🔗 CORS Origin: ${process.env.CORS_ORIGIN || 'http://localhost:3000'}`);
    logger.info(`🎯 Demo endpoints: GET /api/demo-seed, POST /api/demo-seed, POST /api/demo-reset`);
    
    if (!dbConnected) {
      logger.warn(`⚠️  Running in demo mode - database features disabled`);
      logger.info(`💡 To enable full functionality, configure DATABASE_URL in .env`);
    }
  } catch (error) {
    logger.error('Failed to start server', { error });
    process.exit(1);
  }
});

// Graceful shutdown
process.on('SIGTERM', () => {
  logger.info('SIGTERM received, shutting down gracefully');
  server.close(() => {
    logger.info('Process terminated');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  logger.info('SIGINT received, shutting down gracefully');
  server.close(() => {
    logger.info('Process terminated');
    process.exit(0);
  });
});

export default app;