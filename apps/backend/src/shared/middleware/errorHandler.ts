import { Request, Response, NextFunction } from 'express';
import { logger } from '../utils/logger';

export enum ErrorCode {
  // Authentication errors
  INVALID_CREDENTIALS = 'AUTH_001',
  TOKEN_EXPIRED = 'AUTH_002',
  INSUFFICIENT_PERMISSIONS = 'AUTH_003',
  
  // Validation errors
  INVALID_INPUT = 'VAL_001',
  MISSING_REQUIRED_FIELD = 'VAL_002',
  INVALID_FORMAT = 'VAL_003',
  
  // Business logic errors
  RESOURCE_NOT_FOUND = 'BIZ_001',
  RESOURCE_ALREADY_EXISTS = 'BIZ_002',
  OPERATION_NOT_ALLOWED = 'BIZ_003',
  
  // External service errors
  EXTERNAL_API_ERROR = 'EXT_001',
  RATE_LIMIT_EXCEEDED = 'EXT_002',
  SERVICE_UNAVAILABLE = 'EXT_003',
  
  // System errors
  DATABASE_ERROR = 'SYS_001',
  INTERNAL_SERVER_ERROR = 'SYS_002',
  CONFIGURATION_ERROR = 'SYS_003'
}

export class AppError extends Error {
  constructor(
    public code: ErrorCode,
    public message: string,
    public statusCode: number = 500,
    public details?: any
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export const errorHandler = (error: Error, req: Request, res: Response, next: NextFunction) => {
  const requestId = (req as any).id || 'unknown';
  
  // Log error
  logger.error('Request error', {
    requestId,
    error: error.message,
    stack: error.stack,
    url: req.url,
    method: req.method,
    userId: (req as any).user?.id
  });
  
  // Handle known errors
  if (error instanceof AppError) {
    return res.status(error.statusCode).json({
      success: false,
      error: {
        code: error.code,
        message: error.message,
        details: error.details,
        timestamp: new Date().toISOString(),
        requestId
      }
    });
  }
  
  // Handle validation errors
  if (error.name === 'ValidationError') {
    return res.status(400).json({
      success: false,
      error: {
        code: ErrorCode.INVALID_INPUT,
        message: 'Validation failed',
        details: error.message,
        timestamp: new Date().toISOString(),
        requestId
      }
    });
  }
  
  // Handle Prisma errors
  if (error.name === 'PrismaClientKnownRequestError') {
    const prismaError = error as any;
    if (prismaError.code === 'P2002') {
      return res.status(409).json({
        success: false,
        error: {
          code: ErrorCode.RESOURCE_ALREADY_EXISTS,
          message: 'Resource already exists',
          details: prismaError.meta,
          timestamp: new Date().toISOString(),
          requestId
        }
      });
    }
    if (prismaError.code === 'P2025') {
      return res.status(404).json({
        success: false,
        error: {
          code: ErrorCode.RESOURCE_NOT_FOUND,
          message: 'Resource not found',
          details: prismaError.meta,
          timestamp: new Date().toISOString(),
          requestId
        }
      });
    }
  }
  
  // Handle unknown errors
  return res.status(500).json({
    success: false,
    error: {
      code: ErrorCode.INTERNAL_SERVER_ERROR,
      message: 'Internal server error',
      timestamp: new Date().toISOString(),
      requestId
    }
  });
};