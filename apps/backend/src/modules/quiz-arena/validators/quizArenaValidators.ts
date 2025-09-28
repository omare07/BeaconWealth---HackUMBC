import Joi from 'joi';

export const createRoomSchema = Joi.object({
  playerName: Joi.string()
    .min(2)
    .max(20)
    .required()
    .messages({
      'string.min': 'Player name must be at least 2 characters',
      'string.max': 'Player name cannot exceed 20 characters',
      'any.required': 'Player name is required'
    }),
  category: Joi.string()
    .valid('Investing Basics', 'Retirement Planning', 'Risk Management', 'Market Analysis', 'Financial Planning')
    .optional()
    .messages({
      'any.only': 'Invalid category selected'
    }),
  difficulty: Joi.string()
    .valid('EASY', 'MEDIUM', 'HARD')
    .optional()
    .messages({
      'any.only': 'Difficulty must be EASY, MEDIUM, or HARD'
    }),
  maxPlayers: Joi.number()
    .integer()
    .min(2)
    .max(10)
    .optional()
    .default(4)
    .messages({
      'number.base': 'Max players must be a number',
      'number.integer': 'Max players must be an integer',
      'number.min': 'Max players must be at least 2',
      'number.max': 'Max players cannot exceed 10'
    }),
  timeLimit: Joi.number()
    .integer()
    .min(10)
    .max(60)
    .optional()
    .default(30)
    .messages({
      'number.base': 'Time limit must be a number',
      'number.integer': 'Time limit must be an integer',
      'number.min': 'Time limit must be at least 10 seconds',
      'number.max': 'Time limit cannot exceed 60 seconds'
    })
});

export const joinRoomSchema = Joi.object({
  playerName: Joi.string()
    .min(2)
    .max(20)
    .required()
    .messages({
      'string.min': 'Player name must be at least 2 characters',
      'string.max': 'Player name cannot exceed 20 characters',
      'any.required': 'Player name is required'
    })
});

export const submitAnswerSchema = Joi.object({
  questionId: Joi.string()
    .required()
    .messages({
      'any.required': 'Question ID is required'
    }),
  answer: Joi.string()
    .required()
    .messages({
      'any.required': 'Answer is required'
    }),
  timeSpent: Joi.number()
    .min(0)
    .max(60)
    .required()
    .messages({
      'number.base': 'Time spent must be a number',
      'number.min': 'Time spent cannot be negative',
      'number.max': 'Time spent cannot exceed 60 seconds',
      'any.required': 'Time spent is required'
    })
});

export const roomCodeParamsSchema = Joi.object({
  roomCode: Joi.string()
    .length(6)
    .pattern(/^[A-Z0-9]{6}$/)
    .required()
    .messages({
      'string.length': 'Room code must be exactly 6 characters',
      'string.pattern.base': 'Room code must contain only uppercase letters and numbers',
      'any.required': 'Room code is required'
    })
});