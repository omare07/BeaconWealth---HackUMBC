import Joi from 'joi';

export const createWatchlistSchema = Joi.object({
  name: Joi.string()
    .min(1)
    .max(100)
    .required()
    .messages({
      'string.min': 'Watchlist name cannot be empty',
      'string.max': 'Watchlist name cannot exceed 100 characters',
      'any.required': 'Watchlist name is required'
    }),
  description: Joi.string()
    .max(500)
    .optional()
    .messages({
      'string.max': 'Description cannot exceed 500 characters'
    }),
  isDefault: Joi.boolean()
    .optional()
    .messages({
      'boolean.base': 'isDefault must be a boolean'
    })
});

export const addToWatchlistSchema = Joi.object({
  symbol: Joi.string()
    .min(1)
    .max(10)
    .uppercase()
    .required()
    .messages({
      'string.min': 'Stock symbol cannot be empty',
      'string.max': 'Stock symbol cannot exceed 10 characters',
      'any.required': 'Stock symbol is required'
    }),
  notes: Joi.string()
    .max(500)
    .optional()
    .messages({
      'string.max': 'Notes cannot exceed 500 characters'
    }),
  alerts: Joi.object()
    .optional()
    .messages({
      'object.base': 'Alerts must be an object'
    })
});

export const stockSymbolParamsSchema = Joi.object({
  symbol: Joi.string()
    .min(1)
    .max(10)
    .uppercase()
    .required()
    .messages({
      'string.min': 'Stock symbol cannot be empty',
      'string.max': 'Stock symbol cannot exceed 10 characters',
      'any.required': 'Stock symbol is required'
    })
});

export const watchlistParamsSchema = Joi.object({
  id: Joi.string()
    .required()
    .messages({
      'any.required': 'Watchlist ID is required'
    })
});