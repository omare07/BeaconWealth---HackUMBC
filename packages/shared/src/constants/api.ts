// API Base URLs
export const API_BASE_URL = process.env.VITE_API_URL || 'http://localhost:3001';
export const SOCKET_URL = process.env.VITE_SOCKET_URL || 'http://localhost:3001';

// API Endpoints
export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/api/auth/login',
    REGISTER: '/api/auth/register',
    LOGOUT: '/api/auth/logout',
    REFRESH: '/api/auth/refresh',
    VERIFY_EMAIL: '/api/auth/verify-email',
    FORGOT_PASSWORD: '/api/auth/forgot-password',
    RESET_PASSWORD: '/api/auth/reset-password',
    PROFILE: '/api/auth/profile',
  },
  TUTOR: {
    CONVERSATIONS: '/api/tutor/conversations',
    MESSAGES: '/api/tutor/messages',
    CHAT: '/api/tutor/chat',
    ANALYTICS: '/api/tutor/analytics',
  },
  EXPLORER: {
    SEARCH: '/api/explorer/search',
    WATCHLISTS: '/api/explorer/watchlists',
    STOCK_DATA: '/api/explorer/stock-data',
    QUOTE: '/api/explorer/quote',
  },
  SIMULATOR: {
    SCENARIOS: '/api/simulator/scenarios',
    CALCULATE: '/api/simulator/calculate',
    COMPARE: '/api/simulator/compare',
  },
  PORTFOLIO_LAB: {
    PROJECTS: '/api/portfolio-lab/projects',
    EXECUTE: '/api/portfolio-lab/execute',
    TEMPLATES: '/api/portfolio-lab/templates',
  },
  QUIZ_ARENA: {
    ROOMS: '/api/quiz-arena/rooms',
    QUESTIONS: '/api/quiz-arena/questions',
    GAMES: '/api/quiz-arena/games',
    LEADERBOARD: '/api/quiz-arena/leaderboard',
    STATS: '/api/quiz-arena/stats',
  },
} as const;

// HTTP Status Codes
export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  UNPROCESSABLE_ENTITY: 422,
  INTERNAL_SERVER_ERROR: 500,
} as const;

// Request Headers
export const REQUEST_HEADERS = {
  CONTENT_TYPE: 'Content-Type',
  AUTHORIZATION: 'Authorization',
  ACCEPT: 'Accept',
  USER_AGENT: 'User-Agent',
} as const;

// Content Types
export const CONTENT_TYPES = {
  JSON: 'application/json',
  FORM_DATA: 'multipart/form-data',
  URL_ENCODED: 'application/x-www-form-urlencoded',
  TEXT: 'text/plain',
} as const;

// WebSocket Events
export const WEBSOCKET_EVENTS = {
  CONNECTION: 'connection',
  DISCONNECT: 'disconnect',
  ERROR: 'error',
  
  // Quiz Arena Events
  QUIZ: {
    JOIN_ROOM: 'quiz:join_room',
    LEAVE_ROOM: 'quiz:leave_room',
    START_GAME: 'quiz:start_game',
    QUESTION_START: 'quiz:question_start',
    ANSWER_SUBMIT: 'quiz:answer_submit',
    QUESTION_END: 'quiz:question_end',
    GAME_END: 'quiz:game_end',
    PLAYER_JOIN: 'quiz:player_join',
    PLAYER_LEAVE: 'quiz:player_leave',
    ROOM_UPDATE: 'quiz:room_update',
  },
  
  // Real-time Updates
  REALTIME: {
    STOCK_UPDATE: 'realtime:stock_update',
    PORTFOLIO_UPDATE: 'realtime:portfolio_update',
    NOTIFICATION: 'realtime:notification',
  },
} as const;

// Rate Limiting
export const RATE_LIMITS = {
  DEFAULT: {
    WINDOW_MS: 15 * 60 * 1000, // 15 minutes
    MAX_REQUESTS: 100,
  },
  AUTH: {
    WINDOW_MS: 15 * 60 * 1000, // 15 minutes
    MAX_REQUESTS: 5,
  },
  API: {
    WINDOW_MS: 60 * 1000, // 1 minute
    MAX_REQUESTS: 60,
  },
  TUTOR: {
    WINDOW_MS: 60 * 1000, // 1 minute
    MAX_REQUESTS: 10,
  },
} as const;

// Cache TTL (Time To Live) in seconds
export const CACHE_TTL = {
  SHORT: 60, // 1 minute
  MEDIUM: 300, // 5 minutes
  LONG: 3600, // 1 hour
  STOCK_DATA: 60, // 1 minute for stock data
  USER_SESSION: 86400, // 24 hours
} as const;