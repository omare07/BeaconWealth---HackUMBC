import Joi from 'joi';

export const retirementCalculationSchema = Joi.object({
  income: Joi.number()
    .positive()
    .required()
    .messages({
      'number.base': 'Income must be a number',
      'number.positive': 'Income must be positive',
      'any.required': 'Income is required'
    }),
  savingsRate: Joi.number()
    .min(0)
    .max(1)
    .required()
    .messages({
      'number.base': 'Savings rate must be a number',
      'number.min': 'Savings rate cannot be negative',
      'number.max': 'Savings rate cannot exceed 100%',
      'any.required': 'Savings rate is required'
    }),
  age: Joi.number()
    .integer()
    .min(18)
    .max(100)
    .required()
    .messages({
      'number.base': 'Age must be a number',
      'number.integer': 'Age must be an integer',
      'number.min': 'Age must be at least 18',
      'number.max': 'Age cannot exceed 100',
      'any.required': 'Age is required'
    }),
  allocations: Joi.object({
    stocks: Joi.number()
      .min(0)
      .max(1)
      .required()
      .messages({
        'number.base': 'Stock allocation must be a number',
        'number.min': 'Stock allocation cannot be negative',
        'number.max': 'Stock allocation cannot exceed 100%',
        'any.required': 'Stock allocation is required'
      }),
    bonds: Joi.number()
      .min(0)
      .max(1)
      .required()
      .messages({
        'number.base': 'Bond allocation must be a number',
        'number.min': 'Bond allocation cannot be negative',
        'number.max': 'Bond allocation cannot exceed 100%',
        'any.required': 'Bond allocation is required'
      }),
    cash: Joi.number()
      .min(0)
      .max(1)
      .required()
      .messages({
        'number.base': 'Cash allocation must be a number',
        'number.min': 'Cash allocation cannot be negative',
        'number.max': 'Cash allocation cannot exceed 100%',
        'any.required': 'Cash allocation is required'
      })
  }).custom((value, helpers) => {
    const total = value.stocks + value.bonds + value.cash;
    if (Math.abs(total - 1) > 0.01) {
      return helpers.error('any.invalid', { message: 'Allocations must sum to 100%' });
    }
    return value;
  }).required(),
  retirementAge: Joi.number()
    .integer()
    .min(Joi.ref('age'))
    .max(100)
    .optional()
    .messages({
      'number.base': 'Retirement age must be a number',
      'number.integer': 'Retirement age must be an integer',
      'number.min': 'Retirement age must be greater than current age',
      'number.max': 'Retirement age cannot exceed 100'
    }),
  currentSavings: Joi.number()
    .min(0)
    .optional()
    .messages({
      'number.base': 'Current savings must be a number',
      'number.min': 'Current savings cannot be negative'
    }),
  employerMatch: Joi.number()
    .min(0)
    .max(1)
    .optional()
    .messages({
      'number.base': 'Employer match must be a number',
      'number.min': 'Employer match cannot be negative',
      'number.max': 'Employer match cannot exceed 100%'
    })
});