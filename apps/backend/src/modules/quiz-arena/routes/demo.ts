import { Router } from 'express';
import { demoQuizArenaController } from '../controllers/demoQuizArenaController';

const router = Router();

// Demo quiz arena routes
router.get('/status', demoQuizArenaController.getDemoStatus);
router.get('/questions', demoQuizArenaController.getDemoQuestions);
router.get('/bot-names', demoQuizArenaController.getDemoBotNames);
router.post('/create-room', demoQuizArenaController.createDemoRoom);

export default router;