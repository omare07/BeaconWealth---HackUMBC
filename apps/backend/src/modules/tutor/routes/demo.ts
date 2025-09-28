import { Router } from 'express';
import { demoTutorController } from '../controllers/demoTutorController';
import { apiRateLimiter } from '../../../shared/middleware/rateLimiter';

const router = Router();

// Demo tutor routes (no authentication required)
router.post('/chat', apiRateLimiter, demoTutorController.sendMessage);
router.get('/suggestions', demoTutorController.getSuggestions);
router.get('/topics', demoTutorController.getTopics);

export { router as demoTutorRoutes };