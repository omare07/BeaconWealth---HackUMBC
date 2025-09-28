import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { AppError, ErrorCode } from './errorHandler';
import { TokenPayload } from '../types/api';
import { logger } from '../utils/logger';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'your-refresh-secret-key';

// Extract token from Authorization header
const extractTokenFromHeader = (authHeader?: string): string | null => {
  if (!authHeader) return null;
  
  const parts = authHeader.split(' ');
  if (parts.length !== 2 || parts[0] !== 'Bearer') return null;
  
  return parts[1];
};

// Generate JWT tokens
export const generateTokens = (payload: Omit<TokenPayload, 'iat' | 'exp'>): { accessToken: string; refreshToken: string } => {
  const accessToken = jwt.sign(payload, JWT_SECRET, { expiresIn: '15m' });
  const refreshToken = jwt.sign(payload, JWT_REFRESH_SECRET, { expiresIn: '7d' });
  
  return { accessToken, refreshToken };
};

// Verify JWT token
export const verifyToken = (token: string, isRefreshToken = false): TokenPayload => {
  try {
    const secret = isRefreshToken ? JWT_REFRESH_SECRET : JWT_SECRET;
    return jwt.verify(token, secret) as TokenPayload;
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      throw new AppError(ErrorCode.TOKEN_EXPIRED, 'Token has expired', 401);
    }
    throw new AppError(ErrorCode.INVALID_CREDENTIALS, 'Invalid token', 401);
  }
};

// Authentication middleware
export const authenticateToken = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const token = extractTokenFromHeader(req.headers.authorization);
    
    if (!token) {
      throw new AppError(ErrorCode.INVALID_CREDENTIALS, 'Access token required', 401);
    }
    
    const payload = verifyToken(token);
    req.user = payload;
    
    logger.debug('User authenticated', { userId: payload.id, email: payload.email });
    next();
  } catch (error) {
    next(error);
  }
};

// Optional authentication middleware (doesn't throw error if no token)
export const optionalAuth = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const token = extractTokenFromHeader(req.headers.authorization);
    
    if (token) {
      const payload = verifyToken(token);
      req.user = payload;
    }
    
    next();
  } catch (error) {
    // Continue without authentication if token is invalid
    next();
  }
};

// Authorization middleware
export const requirePermission = (permission: string) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(new AppError(ErrorCode.INVALID_CREDENTIALS, 'Authentication required', 401));
    }
    
    if (!req.user.permissions.includes(permission)) {
      return next(new AppError(ErrorCode.INSUFFICIENT_PERMISSIONS, 'Insufficient permissions', 403));
    }
    
    next();
  };
};

// Role-based authorization
export const requireRole = (role: string) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(new AppError(ErrorCode.INVALID_CREDENTIALS, 'Authentication required', 401));
    }
    
    if (!req.user.permissions.includes(`role:${role}`)) {
      return next(new AppError(ErrorCode.INSUFFICIENT_PERMISSIONS, `Role '${role}' required`, 403));
    }
    
    next();
  };
};