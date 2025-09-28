import { Router } from 'express';
import { quizArenaController } from '../controllers/quizArenaController';
import { apiRateLimiter } from '../../../shared/middleware/rateLimiter';
import { validateRequest, validateParams } from '../../../shared/validators/requestValidator';
import {
  createRoomSchema,
  joinRoomSchema,
  submitAnswerSchema,
  roomCodeParamsSchema
} from '../validators/quizArenaValidators';
import demoRoutes from './demo';

const router = Router();

// Create a new quiz room
router.post('/create', 
  apiRateLimiter, 
  validateRequest(createRoomSchema), 
  quizArenaController.createRoom
);

// Join an existing room
router.post('/:roomCode/join', 
  validateParams(roomCodeParamsSchema),
  validateRequest(joinRoomSchema), 
  quizArenaController.joinRoom
);

// Get room status and information
router.get('/:roomCode', 
  validateParams(roomCodeParamsSchema),
  quizArenaController.getRoomStatus
);

// Submit an answer to a question
router.post('/:roomCode/answer', 
  validateParams(roomCodeParamsSchema),
  validateRequest(submitAnswerSchema), 
  quizArenaController.submitAnswer
);

// Start the game (host only)
router.post('/:roomCode/start', 
  validateParams(roomCodeParamsSchema),
  quizArenaController.startGame
);

// Get available quiz categories
router.get('/meta/categories', quizArenaController.getCategories);

// Get available difficulty levels
router.get('/meta/difficulties', quizArenaController.getDifficulties);

// Demo routes
router.use('/demo', demoRoutes);

export { router as quizArenaRoutes };