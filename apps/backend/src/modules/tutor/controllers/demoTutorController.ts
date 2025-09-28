import { Request, Response, NextFunction } from 'express';
import { llmService } from '../../../shared/services/llmService';
import { ApiResponse } from '../../../shared/types/api';
import { logger } from '../../../shared/utils/logger';

export class DemoTutorController {
  async sendMessage(req: Request, res: Response, next: NextFunction) {
    try {
      const { message } = req.body;
      
      if (!message) {
        return res.status(400).json({
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Message is required',
            timestamp: new Date().toISOString(),
            requestId: req.id || 'unknown'
          }
        });
      }

      logger.info('Demo tutor message request', { message: message.substring(0, 100) });

      // Use the LLM service directly for demo mode
      const aiResponse = await llmService.generateFinancialAdvice(message);

      const result = {
        id: `demo-${Date.now()}`,
        conversationId: `demo-conv-${Date.now()}`,
        message: message,
        response: aiResponse.content,
        tokens: aiResponse.tokens,
        createdAt: new Date()
      };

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
      logger.error('Demo tutor message failed', { error });
      next(error);
    }
  }

  async getSuggestions(req: Request, res: Response, next: NextFunction) {
    try {
      const suggestions = [
        "How should I start investing with a small budget?",
        "What's the difference between a 401(k) and an IRA?",
        "How do I create an emergency fund?",
        "What are the basics of stock market investing?",
        "How can I improve my credit score?",
        "What should I know about compound interest?",
        "How do I plan for retirement in my 20s?",
        "What are the different types of investment accounts?",
        "How do I diversify my investment portfolio?",
        "What are some common financial mistakes to avoid?"
      ];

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
      const topics = [
        "Investing Basics",
        "Retirement Planning",
        "Budgeting & Saving",
        "Credit & Debt",
        "Insurance",
        "Tax Planning",
        "Real Estate",
        "Emergency Planning",
        "Financial Goals",
        "Market Analysis"
      ];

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
}

export const demoTutorController = new DemoTutorController();