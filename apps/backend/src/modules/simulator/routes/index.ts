import { Router } from 'express';
import { simulatorController } from '../controllers/simulatorController';
import { apiRateLimiter } from '../../../shared/middleware/rateLimiter';
import { validateRequest } from '../../../shared/validators/requestValidator';
import { retirementCalculationSchema } from '../validators/simulatorValidators';

const router = Router();

// Retirement calculation endpoint
router.post('/retirement', 
  apiRateLimiter, 
  validateRequest(retirementCalculationSchema), 
  simulatorController.calculateRetirement
);

// Get predefined investment scenarios
router.get('/scenarios', simulatorController.getScenarios);

// Get economic and investment assumptions
router.get('/assumptions', simulatorController.getAssumptions);

// Validate portfolio allocation
router.post('/validate-allocation', simulatorController.validateAllocation);

// Generate retirement analysis
router.post('/analyze',
  apiRateLimiter,
  simulatorController.generateRetirementAnalysis
);

export { router as simulatorRoutes };