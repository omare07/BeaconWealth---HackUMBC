import rateLimit from 'express-rate-limit';
import RedisStore from 'rate-limit-redis';
import { createClient } from 'redis';
import { logger } from '../utils/logger.js';

// Redis connection state
let redisClient: any = null;
let redisStore: RedisStore | undefined;
let isRedisEnabled = false;

// Initialize Redis connection with proper demo mode fallback
const initializeRedis = async () => {
  // Skip Redis initialization if REDIS_URL is not provided or explicitly disabled
  const redisUrl = process.env.REDIS_URL;
  if (!redisUrl || redisUrl === 'disabled') {
    logger.info('📦 Redis disabled - using memory store for rate limiting (demo mode)');
    return;
  }

  try {
    // Create Redis client with proper configuration
    redisClient = createClient({
      url: redisUrl,
      socket: {
        connectTimeout: 5000, // 5 second timeout
      },
    });

    // Set up error handler before connecting
    redisClient.on('error', (err: any) => {
      if (!isRedisEnabled) {
        // Only log once when Redis fails initially
        logger.warn('⚠️  Redis connection failed - falling back to memory store for rate limiting (demo mode)');
        logger.debug('Redis error details:', err.message);
      }
    });

    // Attempt to connect with timeout
    await Promise.race([
      redisClient.connect(),
      new Promise((_, reject) =>
        setTimeout(() => reject(new Error('Connection timeout')), 5000)
      )
    ]);

    // If we get here, Redis is connected
    redisStore = new RedisStore({
      sendCommand: (...args: string[]) => redisClient.sendCommand(args),
    });
    isRedisEnabled = true;
    logger.info('✅ Redis connected for rate limiting');
  } catch (error) {
    // Clean up failed client
    if (redisClient) {
      try {
        await redisClient.disconnect();
      } catch (disconnectError) {
        // Ignore disconnect errors
      }
      redisClient = null;
    }
    logger.warn('⚠️  Redis connection failed - using memory store for rate limiting (demo mode)');
    logger.debug('Redis initialization error:', error instanceof Error ? error.message : 'Unknown error');
  }
};

// Initialize Redis connection
initializeRedis();

// General rate limiter
export const rateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: {
    success: false,
    error: {
      code: 'RATE_LIMIT_EXCEEDED',
      message: 'Too many requests from this IP, please try again later.',
      timestamp: new Date().toISOString()
    }
  },
  standardHeaders: true,
  legacyHeaders: false,
  store: redisStore
});

// Strict rate limiter for auth endpoints
export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // Limit each IP to 5 auth requests per windowMs
  message: {
    success: false,
    error: {
      code: 'AUTH_RATE_LIMIT_EXCEEDED',
      message: 'Too many authentication attempts, please try again later.',
      timestamp: new Date().toISOString()
    }
  },
  standardHeaders: true,
  legacyHeaders: false,
  store: redisStore
});

// API rate limiter for expensive operations
export const apiRateLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 30, // Limit each IP to 30 API requests per minute
  message: {
    success: false,
    error: {
      code: 'API_RATE_LIMIT_EXCEEDED',
      message: 'Too many API requests, please try again later.',
      timestamp: new Date().toISOString()
    }
  },
  standardHeaders: true,
  legacyHeaders: false,
  store: redisStore
});

export { redisClient };