import { Router } from 'express';
import { PortfolioLabController } from '../controllers/portfolioLabController';
import { authenticateToken } from '../../../shared/middleware/auth';
import rateLimit from 'express-rate-limit';

const router = Router();

// Rate limiting for code execution
const codeExecutionLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 10, // 10 executions per minute per user
  message: 'Too many code execution requests',
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => (req as any).user?.id || req.ip
});

// Rate limiting for general API calls
const apiLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 100, // 100 requests per minute per user
  message: 'Too many API requests',
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => (req as any).user?.id || req.ip
});

// Apply authentication to all routes
router.use(authenticateToken);

// Apply general rate limiting
router.use(apiLimiter);

// Code execution endpoints
router.post('/execute', codeExecutionLimiter, PortfolioLabController.executeCode);
router.post('/validate', PortfolioLabController.validateCode);

// Template endpoints
router.get('/templates', PortfolioLabController.getTemplates);
router.get('/templates/categories', PortfolioLabController.getTemplateCategories);
router.get('/templates/:id', PortfolioLabController.getTemplate);

// Sandbox management endpoints
router.get('/sandbox/health', PortfolioLabController.getSandboxHealth);
router.get('/sandbox/metrics', PortfolioLabController.getSandboxMetrics);
router.get('/sandbox/executions', PortfolioLabController.getActiveExecutions);
router.delete('/sandbox/executions/:id', PortfolioLabController.cancelExecution);

export default router;