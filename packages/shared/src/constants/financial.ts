// Financial Constants
export const FINANCIAL_CONSTANTS = {
  // Standard rates and assumptions
  DEFAULT_INFLATION_RATE: 0.03, // 3%
  DEFAULT_RETURN_RATE: 0.07, // 7%
  DEFAULT_SALARY_GROWTH_RATE: 0.025, // 2.5%
  
  // Retirement planning
  RETIREMENT: {
    DEFAULT_RETIREMENT_AGE: 65,
    DEFAULT_LIFE_EXPECTANCY: 85,
    REPLACEMENT_RATIO: 0.8, // 80% of pre-retirement income
    SOCIAL_SECURITY_FULL_RETIREMENT_AGE: 67,
  },
  
  // Investment limits (2024 values)
  CONTRIBUTION_LIMITS: {
    IRA_ANNUAL: 7000,
    IRA_CATCH_UP: 1000, // Additional for 50+
    ROTH_IRA_ANNUAL: 7000,
    ROTH_IRA_CATCH_UP: 1000,
    K401_ANNUAL: 23000,
    K401_CATCH_UP: 7500,
    K401_TOTAL_LIMIT: 69000,
  },
  
  // Risk levels
  RISK_LEVELS: {
    CONSERVATIVE: {
      MIN_RETURN: 0.03,
      MAX_RETURN: 0.06,
      VOLATILITY: 0.05,
    },
    MODERATE: {
      MIN_RETURN: 0.05,
      MAX_RETURN: 0.08,
      VOLATILITY: 0.10,
    },
    AGGRESSIVE: {
      MIN_RETURN: 0.07,
      MAX_RETURN: 0.12,
      VOLATILITY: 0.18,
    },
  },
} as const;

// Stock Market Constants
export const MARKET_CONSTANTS = {
  // Trading hours (EST)
  MARKET_HOURS: {
    OPEN: '09:30',
    CLOSE: '16:00',
    PRE_MARKET_START: '04:00',
    AFTER_HOURS_END: '20:00',
  },
  
  // Market holidays (simplified - would need full calendar in production)
  MARKET_HOLIDAYS: [
    'New Year\'s Day',
    'Martin Luther King Jr. Day',
    'Presidents\' Day',
    'Good Friday',
    'Memorial Day',
    'Juneteenth',
    'Independence Day',
    'Labor Day',
    'Thanksgiving Day',
    'Christmas Day',
  ],
  
  // Stock categories
  SECTORS: [
    'Technology',
    'Healthcare',
    'Financial Services',
    'Consumer Cyclical',
    'Communication Services',
    'Industrials',
    'Consumer Defensive',
    'Energy',
    'Utilities',
    'Real Estate',
    'Basic Materials',
  ],
  
  // Market cap categories
  MARKET_CAP_CATEGORIES: {
    MEGA_CAP: 200_000_000_000, // $200B+
    LARGE_CAP: 10_000_000_000, // $10B - $200B
    MID_CAP: 2_000_000_000, // $2B - $10B
    SMALL_CAP: 300_000_000, // $300M - $2B
    MICRO_CAP: 50_000_000, // $50M - $300M
    NANO_CAP: 0, // Under $50M
  },
} as const;

// Quiz Arena Constants
export const QUIZ_CONSTANTS = {
  // Difficulty levels
  DIFFICULTY_LEVELS: ['easy', 'medium', 'hard', 'mixed'] as const,
  
  // Question categories
  CATEGORIES: [
    'Stocks & Investing',
    'Retirement Planning',
    'Personal Finance',
    'Economics',
    'Financial Markets',
    'Banking',
    'Insurance',
    'Taxes',
    'Real Estate',
    'Cryptocurrency',
  ] as const,
  
  // Game settings
  GAME_SETTINGS: {
    MIN_PLAYERS: 2,
    MAX_PLAYERS: 8,
    MIN_QUESTIONS: 5,
    MAX_QUESTIONS: 20,
    MIN_TIME_PER_QUESTION: 10, // seconds
    MAX_TIME_PER_QUESTION: 60, // seconds
    DEFAULT_TIME_PER_QUESTION: 30,
    DEFAULT_QUESTIONS_PER_GAME: 10,
  },
  
  // Scoring
  SCORING: {
    BASE_POINTS: 100,
    TIME_BONUS_MULTIPLIER: 0.5,
    STREAK_BONUS: 10,
    DIFFICULTY_MULTIPLIERS: {
      easy: 1.0,
      medium: 1.5,
      hard: 2.0,
    },
  },
} as const;

// Portfolio Lab Constants
export const PORTFOLIO_LAB_CONSTANTS = {
  // Supported languages
  LANGUAGES: ['javascript', 'typescript', 'python'] as const,
  
  // Execution limits
  EXECUTION_LIMITS: {
    TIMEOUT_MS: 30000, // 30 seconds
    MEMORY_LIMIT_MB: 128,
    OUTPUT_SIZE_LIMIT: 10000, // characters
  },
  
  // File size limits
  FILE_LIMITS: {
    MAX_FILE_SIZE: 100000, // 100KB per file
    MAX_FILES: 10,
    MAX_TOTAL_SIZE: 500000, // 500KB total
  },
  
  // Template categories
  TEMPLATE_CATEGORIES: [
    'Getting Started',
    'Data Analysis',
    'Portfolio Optimization',
    'Risk Management',
    'Backtesting',
    'Technical Analysis',
    'Options Trading',
    'Machine Learning',
  ] as const,
} as const;

// Application Constants
export const APP_CONSTANTS = {
  // Pagination
  PAGINATION: {
    DEFAULT_PAGE_SIZE: 10,
    MAX_PAGE_SIZE: 100,
  },
  
  // File upload
  FILE_UPLOAD: {
    MAX_SIZE: 10 * 1024 * 1024, // 10MB
    ALLOWED_TYPES: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
  },
  
  // Validation
  VALIDATION: {
    PASSWORD_MIN_LENGTH: 8,
    PASSWORD_MAX_LENGTH: 128,
    NAME_MAX_LENGTH: 50,
    EMAIL_MAX_LENGTH: 255,
    DESCRIPTION_MAX_LENGTH: 1000,
  },
  
  // Cache keys
  CACHE_KEYS: {
    USER_SESSION: 'user_session',
    STOCK_DATA: 'stock_data',
    QUIZ_QUESTIONS: 'quiz_questions',
    LEADERBOARD: 'leaderboard',
  },
} as const;

// Error Messages
export const ERROR_MESSAGES = {
  GENERIC: 'An unexpected error occurred. Please try again.',
  NETWORK: 'Network error. Please check your connection.',
  UNAUTHORIZED: 'You are not authorized to perform this action.',
  FORBIDDEN: 'Access denied.',
  NOT_FOUND: 'The requested resource was not found.',
  VALIDATION: 'Please check your input and try again.',
  SERVER_ERROR: 'Server error. Please try again later.',
} as const;

// Success Messages
export const SUCCESS_MESSAGES = {
  SAVED: 'Successfully saved!',
  UPDATED: 'Successfully updated!',
  DELETED: 'Successfully deleted!',
  CREATED: 'Successfully created!',
  SENT: 'Successfully sent!',
} as const;