import { z } from 'zod';

// Base API Response Types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// API Error Types
export interface ApiError {
  code: string;
  message: string;
  details?: Record<string, any>;
}

// Request/Response Schemas using Zod
export const PaginationSchema = z.object({
  page: z.number().min(1).default(1),
  limit: z.number().min(1).max(100).default(10),
  sortBy: z.string().optional(),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
});

export type PaginationParams = z.infer<typeof PaginationSchema>;

// HTTP Status Codes
export enum HttpStatus {
  OK = 200,
  CREATED = 201,
  NO_CONTENT = 204,
  BAD_REQUEST = 400,
  UNAUTHORIZED = 401,
  FORBIDDEN = 403,
  NOT_FOUND = 404,
  CONFLICT = 409,
  UNPROCESSABLE_ENTITY = 422,
  INTERNAL_SERVER_ERROR = 500,
}

// WebSocket Event Types
export interface WebSocketEvent<T = any> {
  type: string;
  payload: T;
  timestamp: string;
  userId?: string;
  roomId?: string;
}

// Common API Endpoints
export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    LOGOUT: '/auth/logout',
    REFRESH: '/auth/refresh',
    VERIFY_EMAIL: '/auth/verify-email',
    FORGOT_PASSWORD: '/auth/forgot-password',
    RESET_PASSWORD: '/auth/reset-password',
  },
  TUTOR: {
    CONVERSATIONS: '/tutor/conversations',
    MESSAGES: '/tutor/messages',
    CHAT: '/tutor/chat',
  },
  EXPLORER: {
    SEARCH: '/explorer/search',
    WATCHLISTS: '/explorer/watchlists',
    STOCK_DATA: '/explorer/stock-data',
  },
  SIMULATOR: {
    SCENARIOS: '/simulator/scenarios',
    CALCULATE: '/simulator/calculate',
    COMPARE: '/simulator/compare',
  },
  PORTFOLIO_LAB: {
    PROJECTS: '/portfolio-lab/projects',
    EXECUTE: '/portfolio-lab/execute',
    TEMPLATES: '/portfolio-lab/templates',
  },
  QUIZ_ARENA: {
    ROOMS: '/quiz-arena/rooms',
    QUESTIONS: '/quiz-arena/questions',
    GAMES: '/quiz-arena/games',
    LEADERBOARD: '/quiz-arena/leaderboard',
  },
} as const;