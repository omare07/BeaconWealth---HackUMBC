import { Request, Response, NextFunction } from 'express';
import { authService, RegisterDto, LoginDto, ChangePasswordDto } from '../services/authService';
import { ApiResponse } from '../../../shared/types/api';
import { logger } from '../../../shared/utils/logger';

export class AuthController {
  async register(req: Request, res: Response, next: NextFunction) {
    try {
      const userData: RegisterDto = req.body;
      const result = await authService.register(userData);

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
      next(error);
    }
  }

  async login(req: Request, res: Response, next: NextFunction) {
    try {
      const credentials: LoginDto = req.body;
      
      // Validate that either email or username is provided
      if (!credentials.email && !credentials.username) {
        return res.status(400).json({
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Either email or username must be provided',
            timestamp: new Date().toISOString(),
            requestId: req.id || 'unknown'
          }
        });
      }

      const result = await authService.login(credentials);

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

  async logout(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user?.id;
      const refreshToken = req.body.refreshToken;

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

      await authService.logout(userId, refreshToken);

      const response: ApiResponse<{ message: string }> = {
        success: true,
        data: { message: 'Logged out successfully' },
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

  async refreshToken(req: Request, res: Response, next: NextFunction) {
    try {
      const { refreshToken } = req.body;
      const tokens = await authService.refreshToken(refreshToken);

      const response: ApiResponse<typeof tokens> = {
        success: true,
        data: tokens,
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

  async changePassword(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user?.id;
      const passwords: ChangePasswordDto = req.body;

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

      await authService.changePassword(userId, passwords);

      const response: ApiResponse<{ message: string }> = {
        success: true,
        data: { message: 'Password changed successfully' },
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

  async forgotPassword(req: Request, res: Response, next: NextFunction) {
    try {
      const { email } = req.body;
      await authService.forgotPassword(email);

      const response: ApiResponse<{ message: string }> = {
        success: true,
        data: { message: 'If the email exists, a password reset link has been sent' },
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

  async resetPassword(req: Request, res: Response, next: NextFunction) {
    try {
      const { token, newPassword } = req.body;
      await authService.resetPassword(token, newPassword);

      const response: ApiResponse<{ message: string }> = {
        success: true,
        data: { message: 'Password reset successfully' },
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

  async getProfile(req: Request, res: Response, next: NextFunction) {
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

      // Get user profile from database
      const user = await authService.getUserProfile(userId);

      const response: ApiResponse<typeof user> = {
        success: true,
        data: user,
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

export const authController = new AuthController();