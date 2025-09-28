import { Router } from 'express';
import { tutorController } from '../controllers/tutorController';
import { authenticateToken } from '../../../shared/middleware/auth';
import { apiRateLimiter } from '../../../shared/middleware/rateLimiter';
import { validateRequest, validateParams } from '../../../shared/validators/requestValidator';
import { 
  chatRequestSchema, 
  feedbackSchema,
  conversationParamsSchema 
} from '../validators/tutorValidators';

const router = Router();

// All tutor routes require authentication
router.use(authenticateToken);

// Chat endpoints
router.post('/chat', apiRateLimiter, validateRequest(chatRequestSchema), tutorController.sendMessage);

// Conversation management
router.get('/conversations', tutorController.getConversations);
router.get('/conversations/:id', validateParams(conversationParamsSchema), tutorController.getConversation);
router.delete('/conversations/:id', validateParams(conversationParamsSchema), tutorController.deleteConversation);
router.post('/conversations/:id/clear', validateParams(conversationParamsSchema), tutorController.clearConversation);

// Suggestions and topics
router.get('/suggestions', tutorController.getSuggestions);
router.get('/topics', tutorController.getTopics);

// Feedback
router.post('/feedback', validateRequest(feedbackSchema), tutorController.submitFeedback);

export { router as tutorRoutes };