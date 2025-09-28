import { Request, Response, NextFunction } from 'express';
import { tutorService, ChatRequest } from '../services/tutorService';
import { ApiResponse, PaginationDto } from '../../../shared/types/api';
import { logger } from '../../../shared/utils/logger';

export class TutorController {
  async sendMessage(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({
          success: false,
          error: {
            code: 'UNAUTHORIZED',
            message: 'User not authenticated',
            timestamp: new Date().toISOString(),
            requestId: req.id || 'unknown'
          }
        });
      }

      const chatRequest: ChatRequest = req.body;
      const result = await tutorService.sendMessage(userId, chatRequest);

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
      next(error);
    }
  }

  async getConversations(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({
          success: false,
          error: {
            code: 'UNAUTHORIZED',
            message: 'User not authenticated',
            timestamp: new Date().toISOString(),
            requestId: req.id || 'unknown'
          }
        });
      }

      const pagination: PaginationDto = {
        page: parseInt(req.query.page as string) || 1,
        limit: parseInt(req.query.limit as string) || 20
      };

      const result = await tutorService.getConversations(userId, pagination);

      const response: ApiResponse<typeof result.conversations> = {
        success: true,
        data: result.conversations,
        meta: {
          pagination: result.meta,
          timestamp: new Date().toISOString(),
          requestId: req.id || 'unknown'
        }
      };

      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  }

  async getConversation(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({
          success: false,
          error: {
            code: 'UNAUTHORIZED',
            message: 'User not authenticated',
            timestamp: new Date().toISOString(),
            requestId: req.id || 'unknown'
          }
        });
      }

      const { id } = req.params;
      const result = await tutorService.getConversation(userId, id);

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
      next(error);
    }
  }

  async deleteConversation(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({
          success: false,
          error: {
            code: 'UNAUTHORIZED',
            message: 'User not authenticated',
            timestamp: new Date().toISOString(),
            requestId: req.id || 'unknown'
          }
        });
      }

      const { id } = req.params;
      await tutorService.deleteConversation(userId, id);

      const response: ApiResponse<{ message: string }> = {
        success: true,
        data: { message: 'Conversation deleted successfully' },
        meta: {
          timestamp: new Date().toISOString(),
          requestId: req.id || 'unknown'
        }
      };

      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  }

  async clearConversation(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({
          success: false,
          error: {
            code: 'UNAUTHORIZED',
            message: 'User not authenticated',
            timestamp: new Date().toISOString(),
            requestId: req.id || 'unknown'
          }
        });
      }

      const { id } = req.params;
      await tutorService.clearConversation(userId, id);

      const response: ApiResponse<{ message: string }> = {
        success: true,
        data: { message: 'Conversation cleared successfully' },
        meta: {
          timestamp: new Date().toISOString(),
          requestId: req.id || 'unknown'
        }
      };

      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  }

  async getSuggestions(req: Request, res: Response, next: NextFunction) {
    try {
      const suggestions = await tutorService.getSuggestions();

      const response: ApiResponse<string[]> = {
        success: true,
        data: suggestions,
        meta: {
          timestamp: new Date().toISOString(),
          requestId: req.id || 'unknown'
        }
      };

      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  }

  async getTopics(req: Request, res: Response, next: NextFunction) {
    try {
      const topics = await tutorService.getTopics();

      const response: ApiResponse<string[]> = {
        success: true,
        data: topics,
        meta: {
          timestamp: new Date().toISOString(),
          requestId: req.id || 'unknown'
        }
      };

      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  }

  async submitFeedback(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({
          success: false,
          error: {
            code: 'UNAUTHORIZED',
            message: 'User not authenticated',
            timestamp: new Date().toISOString(),
            requestId: req.id || 'unknown'
          }
        });
      }

      const { messageId, rating, comment } = req.body;
      await tutorService.submitFeedback(userId, messageId, rating, comment);

      const response: ApiResponse<{ message: string }> = {
        success: true,
        data: { message: 'Feedback submitted successfully' },
        meta: {
          timestamp: new Date().toISOString(),
          requestId: req.id || 'unknown'
        }
      };

      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  }
}

export const tutorController = new TutorController();