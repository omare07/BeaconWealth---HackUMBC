import { Request, Response, NextFunction } from 'express';
import { ApiResponse } from '../../../shared/types/api';
import { logger } from '../../../shared/utils/logger';

// Mock financial quiz questions for demo
const DEMO_QUESTIONS = [
  {
    id: '1',
    text: 'What does P/E ratio stand for in stock analysis?',
    options: ['Price to Earnings', 'Profit to Equity', 'Price to Equity', 'Profit to Earnings'],
    correctAnswer: 0,
    explanation: 'P/E ratio stands for Price-to-Earnings ratio, which compares a company\'s stock price to its earnings per share.',
    category: 'Stock Analysis',
    difficulty: 'easy',
    timeLimit: 30,
    points: 100
  },
  {
    id: '2',
    text: 'What is the recommended emergency fund size?',
    options: ['1-2 months expenses', '3-6 months expenses', '6-12 months expenses', '1-2 years expenses'],
    correctAnswer: 1,
    explanation: 'Financial experts typically recommend having 3-6 months of living expenses saved in an emergency fund.',
    category: 'Personal Finance',
    difficulty: 'easy',
    timeLimit: 30,
    points: 100
  },
  {
    id: '3',
    text: 'What is dollar-cost averaging?',
    options: [
      'Buying stocks at the lowest price',
      'Investing a fixed amount regularly regardless of price',
      'Averaging the cost of multiple stocks',
      'Calculating the average stock price'
    ],
    correctAnswer: 1,
    explanation: 'Dollar-cost averaging is an investment strategy where you invest a fixed amount of money at regular intervals, regardless of market conditions.',
    category: 'Investment Strategy',
    difficulty: 'medium',
    timeLimit: 30,
    points: 150
  },
  {
    id: '4',
    text: 'What is a 401(k)?',
    options: [
      'A type of credit card',
      'An employer-sponsored retirement savings plan',
      'A government bond',
      'A type of insurance'
    ],
    correctAnswer: 1,
    explanation: 'A 401(k) is a retirement savings plan sponsored by an employer that allows employees to save and invest for their retirement on a tax-deferred basis.',
    category: 'Retirement Planning',
    difficulty: 'medium',
    timeLimit: 30,
    points: 150
  },
  {
    id: '5',
    text: 'What is a bear market?',
    options: [
      'A market where prices are rising',
      'A market where prices are falling by 20% or more',
      'A market with high volatility',
      'A market with low trading volume'
    ],
    correctAnswer: 1,
    explanation: 'A bear market is defined as a period when stock prices fall 20% or more from recent highs.',
    category: 'Market Analysis',
    difficulty: 'medium',
    timeLimit: 30,
    points: 150
  }
];

// Financial-themed bot names
const BOT_NAMES = [
  'WealthWizard', 'InvestorBot', 'FinanceGuru', 'MarketMaster',
  'StockSage', 'CryptoKnight', 'BondBuddy', 'DividendDuke',
  'PortfolioProf', 'RiskRanger', 'BullBear', 'TradingTitan'
];

export class DemoQuizArenaController {
  async getDemoQuestions(req: Request, res: Response, next: NextFunction) {
    try {
      logger.info('Getting demo quiz questions');

      const response: ApiResponse<typeof DEMO_QUESTIONS> = {
        success: true,
        data: DEMO_QUESTIONS,
        meta: {
          timestamp: new Date().toISOString(),
          requestId: req.id || 'unknown'
        }
      };

      res.status(200).json(response);
    } catch (error) {
      logger.error('Get demo questions failed', { error });
      next(error);
    }
  }

  async getDemoBotNames(req: Request, res: Response, next: NextFunction) {
    try {
      logger.info('Getting demo bot names');

      const response: ApiResponse<typeof BOT_NAMES> = {
        success: true,
        data: BOT_NAMES,
        meta: {
          timestamp: new Date().toISOString(),
          requestId: req.id || 'unknown'
        }
      };

      res.status(200).json(response);
    } catch (error) {
      logger.error('Get demo bot names failed', { error });
      next(error);
    }
  }

  async createDemoRoom(req: Request, res: Response, next: NextFunction) {
    try {
      const { playerName } = req.body;
      
      logger.info('Creating demo quiz room', { playerName });

      // Generate demo room
      const roomCode = 'DEMO' + Math.random().toString(36).substring(2, 6).toUpperCase();
      
      // Create mock room data
      const demoRoom = {
        id: roomCode,
        name: `Demo Quiz Room`,
        hostId: 'human_player',
        players: [
          {
            id: 'human_player',
            username: playerName,
            avatar: '👤',
            score: 0,
            isReady: true,
            isConnected: true,
            streak: 0,
            powerUps: [],
            rank: 1
          },
          // Add 3 bot players
          ...BOT_NAMES.slice(0, 3).map((name, index) => ({
            id: `bot_${index}`,
            username: name,
            avatar: '🤖',
            score: 0,
            isReady: true,
            isConnected: true,
            streak: 0,
            powerUps: [],
            rank: index + 2
          }))
        ],
        maxPlayers: 4,
        isPrivate: false,
        status: 'waiting',
        settings: {
          questionCount: 5,
          timePerQuestion: 30,
          difficulty: 'mixed',
          categories: ['Financial Literacy'],
          powerUpsEnabled: false,
          spectatorMode: false,
        },
        currentQuestion: undefined,
        questionNumber: 0,
        timeRemaining: 30,
        createdAt: new Date(),
      };

      const response: ApiResponse<{ roomCode: string; room: typeof demoRoom }> = {
        success: true,
        data: { roomCode, room: demoRoom },
        meta: {
          timestamp: new Date().toISOString(),
          requestId: req.id || 'unknown'
        }
      };

      res.status(201).json(response);
    } catch (error) {
      logger.error('Create demo room failed', { error, request: req.body });
      next(error);
    }
  }

  async getDemoStatus(req: Request, res: Response, next: NextFunction) {
    try {
      logger.info('Getting demo quiz status');

      const demoStatus = {
        available: true,
        questionsCount: DEMO_QUESTIONS.length,
        botNamesCount: BOT_NAMES.length,
        features: [
          'No internet connection required',
          'AI bot opponents',
          'Financial literacy questions',
          'Real-time scoring',
          'Instant feedback'
        ]
      };

      const response: ApiResponse<typeof demoStatus> = {
        success: true,
        data: demoStatus,
        meta: {
          timestamp: new Date().toISOString(),
          requestId: req.id || 'unknown'
        }
      };

      res.status(200).json(response);
    } catch (error) {
      logger.error('Get demo status failed', { error });
      next(error);
    }
  }
}

export const demoQuizArenaController = new DemoQuizArenaController();