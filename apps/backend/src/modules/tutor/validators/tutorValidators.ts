import Joi from 'joi';

export const chatRequestSchema = Joi.object({
  message: Joi.string()
    .min(1)
    .max(2000)
    .required()
    .messages({
      'string.min': 'Message cannot be empty',
      'string.max': 'Message cannot exceed 2000 characters',
      'any.required': 'Message is required'
    }),
  conversationId: Joi.string()
    .optional()
    .messages({
      'string.base': 'Conversation ID must be a string'
    })
});

export const feedbackSchema = Joi.object({
  messageId: Joi.string()
    .required()
    .messages({
      'any.required': 'Message ID is required'
    }),
  rating: Joi.number()
    .integer()
    .min(1)
    .max(5)
    .required()
    .messages({
      'number.base': 'Rating must be a number',
      'number.integer': 'Rating must be an integer',
      'number.min': 'Rating must be at least 1',
      'number.max': 'Rating cannot exceed 5',
      'any.required': 'Rating is required'
    }),
  comment: Joi.string()
    .max(500)
    .optional()
    .messages({
      'string.max': 'Comment cannot exceed 500 characters'
    })
});

export const conversationParamsSchema = Joi.object({
  id: Joi.string()
    .required()
    .messages({
      'any.required': 'Conversation ID is required'
    })
});