import { Request, Response, NextFunction } from 'express';
import { 
  quizArenaService, 
  CreateRoomRequest, 
  JoinRoomRequest, 
  SubmitAnswerRequest 
} from '../services/quizArenaService';
import { ApiResponse } from '../../../shared/types/api';
import { logger } from '../../../shared/utils/logger';

export class QuizArenaController {
  async createRoom(req: Request, res: Response, next: NextFunction) {
    try {
      const createRoomRequest: CreateRoomRequest = req.body;
      
      logger.info('Creating quiz room', {
        playerName: createRoomRequest.playerName,
        category: createRoomRequest.category,
        difficulty: createRoomRequest.difficulty
      });

      const result = await quizArenaService.createRoom(createRoomRequest);

      const response: ApiResponse<typeof result> = {
        success: true,
        data: result,
        meta: {
          timestamp: new Date().toISOString(),
          requestId: req.id || 'unknown'
        }
      };

      res.status(201).json(response);
    } catch (error) {
      logger.error('Create room failed', { error, request: req.body });
      next(error);
    }
  }

  async joinRoom(req: Request, res: Response, next: NextFunction) {
    try {
      const { roomCode } = req.params;
      const joinRoomRequest: JoinRoomRequest = req.body;
      
      logger.info('Player joining room', {
        roomCode,
        playerName: joinRoomRequest.playerName
      });

      const result = await quizArenaService.joinRoom(roomCode, joinRoomRequest);

      const response: ApiResponse<typeof result> = {
        success: true,
        data: result,
        meta: {
          timestamp: new Date().toISOString(),
          requestId: req.id || 'unknown'
        }
      };

      res.status(200).json(response);
    } catch (error) {
      logger.error('Join room failed', { error, roomCode: req.params.roomCode, request: req.body });
      next(error);
    }
  }

  async getRoomStatus(req: Request, res: Response, next: NextFunction) {
    try {
      const { roomCode } = req.params;
      
      const result = await quizArenaService.getRoomStatus(roomCode);

      const response: ApiResponse<typeof result> = {
        success: true,
        data: result,
        meta: {
          timestamp: new Date().toISOString(),
          requestId: req.id || 'unknown'
        }
      };

      res.status(200).json(response);
    } catch (error) {
      logger.error('Get room status failed', { error, roomCode: req.params.roomCode });
      next(error);
    }
  }

  async submitAnswer(req: Request, res: Response, next: NextFunction) {
    try {
      const { roomCode } = req.params;
      const submitAnswerRequest: SubmitAnswerRequest = req.body;
      const playerId = req.headers['x-player-id'] as string;

      if (!playerId) {
        return res.status(400).json({
          success: false,
          error: {
            code: 'MISSING_PLAYER_ID',
            message: 'Player ID is required in x-player-id header',
            timestamp: new Date().toISOString(),
            requestId: req.id || 'unknown'
          }
        });
      }
      
      logger.info('Submitting answer', {
        roomCode,
        playerId,
        questionId: submitAnswerRequest.questionId,
        timeSpent: submitAnswerRequest.timeSpent
      });

      const result = await quizArenaService.submitAnswer(roomCode, playerId, submitAnswerRequest);

      const response: ApiResponse<typeof result> = {
        success: true,
        data: result,
        meta: {
          timestamp: new Date().toISOString(),
          requestId: req.id || 'unknown'
        }
      };

      res.status(200).json(response);
    } catch (error) {
      logger.error('Submit answer failed', { 
        error, 
        roomCode: req.params.roomCode, 
        request: req.body 
      });
      next(error);
    }
  }

  async startGame(req: Request, res: Response, next: NextFunction) {
    try {
      const { roomCode } = req.params;
      const hostId = req.headers['x-player-id'] as string;

      if (!hostId) {
        return res.status(400).json({
          success: false,
          error: {
            code: 'MISSING_PLAYER_ID',
            message: 'Player ID is required in x-player-id header',
            timestamp: new Date().toISOString(),
            requestId: req.id || 'unknown'
          }
        });
      }
      
      logger.info('Starting game', {
        roomCode,
        hostId
      });

      const result = await quizArenaService.startGame(roomCode, hostId);

      const response: ApiResponse<typeof result> = {
        success: true,
        data: result,
        meta: {
          timestamp: new Date().toISOString(),
          requestId: req.id || 'unknown'
        }
      };

      res.status(200).json(response);
    } catch (error) {
      logger.error('Start game failed', { 
        error, 
        roomCode: req.params.roomCode 
      });
      next(error);
    }
  }

  async getCategories(req: Request, res: Response, next: NextFunction) {
    try {
      const categories = [
        {
          id: 'investing-basics',
          name: 'Investing Basics',
          description: 'Fundamental concepts of investing',
          questionCount: 25
        },
        {
          id: 'retirement-planning',
          name: 'Retirement Planning',
          description: '401(k), IRA, and retirement strategies',
          questionCount: 20
        },
        {
          id: 'risk-management',
          name: 'Risk Management',
          description: 'Portfolio diversification and risk assessment',
          questionCount: 18
        },
        {
          id: 'market-analysis',
          name: 'Market Analysis',
          description: 'Market trends and analysis techniques',
          questionCount: 15
        },
        {
          id: 'financial-planning',
          name: 'Financial Planning',
          description: 'Budgeting, saving, and financial goals',
          questionCount: 22
        }
      ];

      const response: ApiResponse<typeof categories> = {
        success: true,
        data: categories,
        meta: {
          timestamp: new Date().toISOString(),
          requestId: req.id || 'unknown'
        }
      };

      res.status(200).json(response);
    } catch (error) {
      logger.error('Get categories failed', { error });
      next(error);
    }
  }

  async getDifficulties(req: Request, res: Response, next: NextFunction) {
    try {
      const difficulties = [
        {
          level: 'EASY',
          name: 'Easy',
          description: 'Basic financial concepts',
          timeLimit: 30,
          pointMultiplier: 1.0
        },
        {
          level: 'MEDIUM',
          name: 'Medium',
          description: 'Intermediate financial knowledge',
          timeLimit: 25,
          pointMultiplier: 1.5
        },
        {
          level: 'HARD',
          name: 'Hard',
          description: 'Advanced financial concepts',
          timeLimit: 20,
          pointMultiplier: 2.0
        }
      ];

      const response: ApiResponse<typeof difficulties> = {
        success: true,
        data: difficulties,
        meta: {
          timestamp: new Date().toISOString(),
          requestId: req.id || 'unknown'
        }
      };

      res.status(200).json(response);
    } catch (error) {
      logger.error('Get difficulties failed', { error });
      next(error);
    }
  }
}

export const quizArenaController = new QuizArenaController();