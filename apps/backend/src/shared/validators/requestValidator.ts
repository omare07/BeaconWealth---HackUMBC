import { Request, Response, NextFunction } from 'express';
import Joi from 'joi';
import { AppError, ErrorCode } from '../middleware/errorHandler';

export const validateRequest = (schema: Joi.Schema) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const { error } = schema.validate(req.body, { abortEarly: false });
    
    if (error) {
      const details = error.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message
      }));
      
      throw new AppError(
        ErrorCode.INVALID_INPUT,
        'Validation failed',
        400,
        details
      );
    }
    
    next();
  };
};

export const validateQuery = (schema: Joi.Schema) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const { error } = schema.validate(req.query, { abortEarly: false });
    
    if (error) {
      const details = error.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message
      }));
      
      throw new AppError(
        ErrorCode.INVALID_INPUT,
        'Query validation failed',
        400,
        details
      );
    }
    
    next();
  };
};

export const validateParams = (schema: Joi.Schema) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const { error } = schema.validate(req.params, { abortEarly: false });
    
    if (error) {
      const details = error.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message
      }));
      
      throw new AppError(
        ErrorCode.INVALID_INPUT,
        'Parameter validation failed',
        400,
        details
      );
    }
    
    next();
  };
};