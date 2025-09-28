import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { createServer } from 'http';
import { SandboxService } from '@/services/SandboxService';
import { SecurityLogger } from '@/utils/logger';
import { 
  validateRequest, 
  codeExecutionSchema, 
  healthCheckSchema,
  SecurityValidator,
  RateLimitValidator 
} from '@/utils/validation';
import config from '@/config';
import logger from '@/utils/logger';

// Create Express app
const app = express();
const server = createServer(app);

// Initialize sandbox service
const sandboxService = new SandboxService();

// Security middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", "data:"],
      connectSrc: ["'self'"],
      fontSrc: ["'self'"],
      objectSrc: ["'none'"],
      mediaSrc: ["'self'"],
      frameSrc: ["'none'"],
    },
  },
  crossOriginEmbedderPolicy: false,
  hsts: {
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true
  }
}));

// CORS configuration
app.use(cors({
  origin: (origin, callback) => {
    if (SecurityValidator.validateRequestOrigin(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  maxAge: 86400 // 24 hours
}));

// Body parsing middleware
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

// Global rate limiting
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 1000, // 1000 requests per window
  message: 'Too many requests from this IP',
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => req.ip
});

app.use(globalLimiter);

// Code execution rate limiting (stricter)
const codeExecutionLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 10, // 10 code executions per minute
  message: 'Too many code execution requests',
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => req.ip,
  skipSuccessfulRequests: false
});

// Security middleware for request validation
app.use((req, res, next) => {
  // Validate User-Agent
  if (!SecurityValidator.validateUserAgent(req.get('User-Agent'))) {
    SecurityLogger.logSecurityViolation(
      'unknown',
      'invalid_user_agent',
      { userAgent: req.get('User-Agent'), ip: req.ip },
      'medium'
    );
    return res.status(403).json({ error: 'Invalid User-Agent' });
  }

  // Validate IP address
  if (!SecurityValidator.validateIPAddress(req.ip)) {
    SecurityLogger.logSecurityViolation(
      'unknown',
      'blocked_ip',
      { ip: req.ip },
      'high'
    );
    return res.status(403).json({ error: 'Access denied' });
  }

  next();
});

// Request logging middleware
app.use((req, res, next) => {
  logger.info('Request received', {
    method: req.method,
    url: req.url,
    ip: req.ip,
    userAgent: req.get('User-Agent'),
    timestamp: new Date().toISOString()
  });
  next();
});

// Health check endpoint
app.get('/health', validateRequest(healthCheckSchema), async (req, res) => {
  try {
    const healthCheck = await sandboxService.getHealthCheck();
    res.json(healthCheck);
  } catch (error) {
    logger.error('Health check failed', error);
    res.status(500).json({ 
      error: 'Health check failed',
      status: 'unhealthy',
      timestamp: new Date()
    });
  }
});

// Metrics endpoint
app.get('/metrics', (req, res) => {
  try {
    const metrics = sandboxService.getMetrics();
    res.json(metrics);
  } catch (error) {
    logger.error('Metrics retrieval failed', error);
    res.status(500).json({ error: 'Failed to retrieve metrics' });
  }
});

// Code execution endpoint
app.post('/execute', 
  codeExecutionLimiter,
  validateRequest(codeExecutionSchema), 
  async (req, res) => {
    const startTime = Date.now();
    
    try {
      const { code, language, userId, projectId, timeout, memoryLimit, context } = req.validatedBody;

      // Additional security validation
      const safetyCheck = SecurityValidator.validateCodeSafety(code);
      if (!safetyCheck.safe) {
        SecurityLogger.logSecurityViolation(
          userId,
          'unsafe_code',
          { violations: safetyCheck.violations, ip: req.ip },
          'high'
        );
        return res.status(400).json({
          error: 'Code contains prohibited patterns',
          violations: safetyCheck.violations
        });
      }

      // Execute code
      const result = await sandboxService.executeCode({
        code,
        language,
        userId,
        projectId,
        timeout,
        memoryLimit,
        context
      });

      const processingTime = Date.now() - startTime;
      
      // Log performance
      SecurityLogger.logPerformanceMetric('request_processing_time', processingTime, 'ms', {
        endpoint: '/execute',
        language,
        success: result.success
      });

      res.json(result);
    } catch (error) {
      const processingTime = Date.now() - startTime;
      
      logger.error('Code execution failed', {
        error: error instanceof Error ? error.message : String(error),
        processingTime,
        ip: req.ip,
        userAgent: req.get('User-Agent')
      });

      res.status(500).json({
        error: 'Code execution failed',
        message: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }
);

// Active executions endpoint
app.get('/executions', (req, res) => {
  try {
    const activeExecutions = sandboxService.getActiveExecutions();
    res.json({
      count: activeExecutions.length,
      executions: activeExecutions.map(exec => ({
        id: exec.id,
        userId: exec.userId,
        language: exec.language,
        projectId: exec.projectId
      }))
    });
  } catch (error) {
    logger.error('Failed to get active executions', error);
    res.status(500).json({ error: 'Failed to retrieve active executions' });
  }
});

// Cancel execution endpoint
app.delete('/executions/:id', (req, res) => {
  try {
    const { id } = req.params;
    const cancelled = sandboxService.cancelExecution(id);
    
    if (cancelled) {
      res.json({ message: 'Execution cancelled', id });
    } else {
      res.status(404).json({ error: 'Execution not found', id });
    }
  } catch (error) {
    logger.error('Failed to cancel execution', error);
    res.status(500).json({ error: 'Failed to cancel execution' });
  }
});

// Configuration endpoint (admin only)
app.get('/config', (req, res) => {
  try {
    const config = sandboxService.getSandboxConfig();
    res.json(config);
  } catch (error) {
    logger.error('Failed to get configuration', error);
    res.status(500).json({ error: 'Failed to retrieve configuration' });
  }
});

// Update configuration endpoint (admin only)
app.put('/config', (req, res) => {
  try {
    sandboxService.updateSandboxConfig(req.body);
    res.json({ message: 'Configuration updated successfully' });
  } catch (error) {
    logger.error('Failed to update configuration', error);
    res.status(500).json({ error: 'Failed to update configuration' });
  }
});

// Error handling middleware
app.use((error: Error, req: express.Request, res: express.Response, next: express.NextFunction) => {
  logger.error('Unhandled error', {
    error: error.message,
    stack: error.stack,
    url: req.url,
    method: req.method,
    ip: req.ip
  });

  res.status(500).json({
    error: 'Internal server error',
    message: config.server.nodeEnv === 'development' ? error.message : 'Something went wrong'
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    error: 'Not found',
    message: `Route ${req.method} ${req.url} not found`
  });
});

// Graceful shutdown handling
process.on('SIGTERM', () => {
  logger.info('SIGTERM received, shutting down gracefully');
  server.close(() => {
    logger.info('Server closed');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  logger.info('SIGINT received, shutting down gracefully');
  server.close(() => {
    logger.info('Server closed');
    process.exit(0);
  });
});

// Unhandled promise rejection handler
process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled promise rejection', {
    reason: reason instanceof Error ? reason.message : String(reason),
    stack: reason instanceof Error ? reason.stack : undefined
  });
});

// Uncaught exception handler
process.on('uncaughtException', (error) => {
  logger.error('Uncaught exception', {
    error: error.message,
    stack: error.stack
  });
  process.exit(1);
});

// Start server
const PORT = config.server.port;
const HOST = config.server.host;

server.listen(PORT, HOST, () => {
  logger.info(`Sandbox worker server started`, {
    port: PORT,
    host: HOST,
    nodeEnv: config.server.nodeEnv,
    timestamp: new Date().toISOString()
  });

  // Log startup metrics
  SecurityLogger.logSystemEvent('server_started', {
    port: PORT,
    host: HOST,
    nodeEnv: config.server.nodeEnv,
    resourceLimits: config.resourceLimits
  });
});

// Setup periodic cleanup
setInterval(() => {
  RateLimitValidator.cleanup();
}, 5 * 60 * 1000); // Cleanup every 5 minutes

export default app;