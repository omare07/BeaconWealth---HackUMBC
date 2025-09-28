import { supabase } from '../../../shared/services/database';
import { AppError, ErrorCode } from '../../../shared/middleware/errorHandler';
import { logger } from '../../../shared/utils/logger';
import { Server } from 'socket.io';

export interface CreateRoomRequest {
  playerName: string;
  category?: string;
  difficulty?: 'EASY' | 'MEDIUM' | 'HARD';
  maxPlayers?: number;
  timeLimit?: number;
}

export interface JoinRoomRequest {
  playerName: string;
}

export interface SubmitAnswerRequest {
  questionId: string;
  answer: string | number;
  timeSpent: number;
}

export interface Player {
  id: string;
  name: string;
  score: number;
  correctAnswers: number;
  totalAnswers: number;
  joinedAt: Date;
  isHost: boolean;
}

export interface Question {
  id: string;
  questionText: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
  category: string;
  difficultyLevel: string;
  timeLimit: number;
}

export interface QuizRoom {
  roomCode: string;
  status: 'WAITING' | 'IN_PROGRESS' | 'FINISHED';
  currentQuestion: number;
  totalQuestions: number;
  players: Player[];
  questions: Question[];
  leaderboard: Player[];
  settings: {
    category?: string;
    difficulty?: string;
    maxPlayers: number;
    timeLimit: number;
  };
  createdAt: Date;
  startedAt?: Date;
  finishedAt?: Date;
}

export class QuizArenaService {
  private rooms: Map<string, QuizRoom> = new Map();
  private readonly ROOM_EXPIRY_TIME = 2 * 60 * 60 * 1000; // 2 hours
  private io?: Server;

  constructor() {
    // Clean up expired rooms every 30 minutes
    setInterval(() => {
      this.cleanupExpiredRooms();
    }, 30 * 60 * 1000);
  }

  setSocketIO(io: Server) {
    this.io = io;
  }

  async createRoom(request: CreateRoomRequest): Promise<{ roomCode: string }> {
    try {
      const roomCode = this.generateRoomCode();
      
      // Get questions for the quiz
      const questions = await this.getQuizQuestions(
        request.category,
        request.difficulty,
        10 // 10 questions per quiz
      );

      if (questions.length === 0) {
        throw new AppError(ErrorCode.RESOURCE_NOT_FOUND, 'No questions available for the selected criteria', 404);
      }

      const room: QuizRoom = {
        roomCode,
        status: 'WAITING',
        currentQuestion: 0,
        totalQuestions: questions.length,
        players: [{
          id: this.generatePlayerId(),
          name: request.playerName,
          score: 0,
          correctAnswers: 0,
          totalAnswers: 0,
          joinedAt: new Date(),
          isHost: true
        }],
        questions,
        leaderboard: [],
        settings: {
          category: request.category,
          difficulty: request.difficulty,
          maxPlayers: request.maxPlayers || 4,
          timeLimit: request.timeLimit || 30
        },
        createdAt: new Date()
      };

      this.rooms.set(roomCode, room);

      logger.info('Quiz room created', {
        roomCode,
        hostName: request.playerName,
        category: request.category,
        difficulty: request.difficulty
      });

      return { roomCode };
    } catch (error) {
      logger.error('Create room failed', { error, request });
      throw error;
    }
  }

  async joinRoom(roomCode: string, request: JoinRoomRequest): Promise<QuizRoom> {
    try {
      const room = this.rooms.get(roomCode);
      
      if (!room) {
        throw new AppError(ErrorCode.RESOURCE_NOT_FOUND, 'Room not found', 404);
      }

      if (room.status !== 'WAITING') {
        throw new AppError(ErrorCode.OPERATION_NOT_ALLOWED, 'Room is not accepting new players', 400);
      }

      if (room.players.length >= room.settings.maxPlayers) {
        throw new AppError(ErrorCode.OPERATION_NOT_ALLOWED, 'Room is full', 400);
      }

      // Check if player name is already taken
      if (room.players.some(p => p.name.toLowerCase() === request.playerName.toLowerCase())) {
        throw new AppError(ErrorCode.RESOURCE_ALREADY_EXISTS, 'Player name is already taken', 409);
      }

      const newPlayer: Player = {
        id: this.generatePlayerId(),
        name: request.playerName,
        score: 0,
        correctAnswers: 0,
        totalAnswers: 0,
        joinedAt: new Date(),
        isHost: false
      };

      room.players.push(newPlayer);

      // Emit real-time update if WebSocket is available
      if (this.io) {
        this.io.to(roomCode).emit('quiz:player-joined', {
          playerName: request.playerName,
          room: this.sanitizeRoomForClient(room)
        });
      }

      logger.info('Player joined room', {
        roomCode,
        playerName: request.playerName,
        totalPlayers: room.players.length
      });

      return this.sanitizeRoomForClient(room);
    } catch (error) {
      logger.error('Join room failed', { error, roomCode, request });
      throw error;
    }
  }

  async getRoomStatus(roomCode: string): Promise<QuizRoom> {
    try {
      const room = this.rooms.get(roomCode);
      
      if (!room) {
        throw new AppError(ErrorCode.RESOURCE_NOT_FOUND, 'Room not found', 404);
      }

      return this.sanitizeRoomForClient(room);
    } catch (error) {
      logger.error('Get room status failed', { error, roomCode });
      throw error;
    }
  }

  async submitAnswer(roomCode: string, playerId: string, request: SubmitAnswerRequest): Promise<{
    correct: boolean;
    score: number;
    leaderboard: Player[];
    nextQuestion?: Question;
    gameFinished?: boolean;
  }> {
    try {
      const room = this.rooms.get(roomCode);
      
      if (!room) {
        throw new AppError(ErrorCode.RESOURCE_NOT_FOUND, 'Room not found', 404);
      }

      if (room.status !== 'IN_PROGRESS') {
        throw new AppError(ErrorCode.OPERATION_NOT_ALLOWED, 'Game is not in progress', 400);
      }

      const player = room.players.find(p => p.id === playerId);
      if (!player) {
        throw new AppError(ErrorCode.RESOURCE_NOT_FOUND, 'Player not found', 404);
      }

      const currentQuestion = room.questions[room.currentQuestion];
      if (!currentQuestion || currentQuestion.id !== request.questionId) {
        throw new AppError(ErrorCode.INVALID_INPUT, 'Invalid question', 400);
      }

      // Calculate score - handle both string answers and indices
      let isCorrect = false;
      if (typeof request.answer === 'string') {
        // Direct string comparison
        isCorrect = request.answer === currentQuestion.correctAnswer;
      } else if (typeof request.answer === 'number') {
        // Index-based comparison
        const answerIndex = request.answer;
        isCorrect = answerIndex >= 0 && answerIndex < currentQuestion.options.length &&
                   currentQuestion.options[answerIndex] === currentQuestion.correctAnswer;
      }
      let points = 0;
      
      if (isCorrect) {
        // Base points + time bonus (faster answers get more points)
        const basePoints = 100;
        const timeBonus = Math.max(0, (room.settings.timeLimit - request.timeSpent) * 2);
        points = basePoints + timeBonus;
        player.correctAnswers++;
      }

      player.score += points;
      player.totalAnswers++;

      // Update leaderboard
      room.leaderboard = [...room.players].sort((a, b) => b.score - a.score);

      // Emit real-time leaderboard update
      if (this.io) {
        this.io.to(roomCode).emit('quiz:leaderboard-updated', {
          leaderboard: room.leaderboard
        });
      }

      // Check if this was the last question
      const gameFinished = room.currentQuestion >= room.totalQuestions - 1;
      let nextQuestion: Question | undefined;

      if (!gameFinished) {
        room.currentQuestion++;
        nextQuestion = this.sanitizeQuestionForClient(room.questions[room.currentQuestion]);
        
        // Emit next question to all players
        if (this.io) {
          this.io.to(roomCode).emit('quiz:next-question', {
            question: nextQuestion
          });
        }

        // Start bot simulations for the next question
        room.players.filter(p => p.id.startsWith('bot_')).forEach(bot => {
          this.simulateBotAnswer(room, bot);
        });
      } else {
        room.status = 'FINISHED';
        room.finishedAt = new Date();
        
        // Emit game finished to all players
        if (this.io) {
          this.io.to(roomCode).emit('quiz:game-finished', {
            leaderboard: room.leaderboard
          });
        }
      }

      logger.info('Answer submitted', {
        roomCode,
        playerId,
        playerName: player.name,
        correct: isCorrect,
        score: points,
        totalScore: player.score
      });

      return {
        correct: isCorrect,
        score: points,
        leaderboard: room.leaderboard,
        nextQuestion,
        gameFinished
      };
    } catch (error) {
      logger.error('Submit answer failed', { error, roomCode, playerId, request });
      throw error;
    }
  }

  async startGame(roomCode: string, hostId: string): Promise<{ question: Question }> {
    try {
      const room = this.rooms.get(roomCode);
      
      if (!room) {
        throw new AppError(ErrorCode.RESOURCE_NOT_FOUND, 'Room not found', 404);
      }

      const host = room.players.find(p => p.id === hostId && p.isHost);
      if (!host) {
        throw new AppError(ErrorCode.INSUFFICIENT_PERMISSIONS, 'Only the host can start the game', 403);
      }

      if (room.status !== 'WAITING') {
        throw new AppError(ErrorCode.OPERATION_NOT_ALLOWED, 'Game cannot be started', 400);
      }

      // Add bot players if needed for single-player testing
      if (room.players.length < 2) {
        this.addBotPlayers(room, 2 - room.players.length);
      }

      room.status = 'IN_PROGRESS';
      room.startedAt = new Date();
      room.currentQuestion = 0;

      const firstQuestion = this.sanitizeQuestionForClient(room.questions[0]);

      // Emit game started to all players in room
      if (this.io) {
        this.io.to(roomCode).emit('quiz:game-started', {
          question: firstQuestion,
          roomCode
        });
      }

      // Start bot simulations for the first question
      room.players.filter(p => p.id.startsWith('bot_')).forEach(bot => {
        this.simulateBotAnswer(room, bot);
      });

      logger.info('Game started', {
        roomCode,
        hostName: host.name,
        playerCount: room.players.length,
        botCount: room.players.filter(p => p.id.startsWith('bot_')).length
      });

      return { question: firstQuestion };
    } catch (error) {
      logger.error('Start game failed', { error, roomCode, hostId });
      throw error;
    }
  }

  private async getQuizQuestions(
    category?: string,
    difficulty?: string,
    limit: number = 10
  ): Promise<Question[]> {
    try {
      // Try to get from database first
      let query = supabase
        .from('quiz_questions')
        .select('*')
        .eq('is_active', true)
        .eq('is_verified', true)
        .order('created_at', { ascending: false })
        .limit(limit);

      if (category) {
        query = query.eq('category', category);
      }

      if (difficulty) {
        query = query.eq('difficulty_level', difficulty);
      }

      const { data: dbQuestions, error } = await query;

      if (error) throw error;

      if (dbQuestions && dbQuestions.length > 0) {
        return dbQuestions.map((q: any) => ({
          id: q.id,
          questionText: q.question_text,
          options: Array.isArray(q.options) ? q.options : JSON.parse(q.options as string),
          correctAnswer: q.correct_answer,
          explanation: q.explanation || '',
          category: q.category,
          difficultyLevel: q.difficulty_level,
          timeLimit: 30
        }));
      }

      // Fallback to mock questions if database is empty
      return this.getMockQuestions(category, difficulty, limit);
    } catch (error) {
      logger.warn('Database questions unavailable, using mock data', { error });
      return this.getMockQuestions(category, difficulty, limit);
    }
  }

  private getMockQuestions(category?: string, difficulty?: string, limit: number = 10): Question[] {
    const mockQuestions: Question[] = [
      {
        id: '1',
        questionText: 'What is compound interest?',
        options: [
          'Interest earned only on the principal amount',
          'Interest earned on both principal and previously earned interest',
          'A type of bank account',
          'A government bond'
        ],
        correctAnswer: 'Interest earned on both principal and previously earned interest',
        explanation: 'Compound interest is interest calculated on the initial principal and also on the accumulated interest from previous periods.',
        category: 'Investing Basics',
        difficultyLevel: 'EASY',
        timeLimit: 30
      },
      {
        id: '2',
        questionText: 'What does diversification mean in investing?',
        options: [
          'Putting all money in one stock',
          'Spreading investments across different assets to reduce risk',
          'Only investing in bonds',
          'Avoiding all investments'
        ],
        correctAnswer: 'Spreading investments across different assets to reduce risk',
        explanation: 'Diversification is a risk management strategy that mixes a wide variety of investments within a portfolio.',
        category: 'Risk Management',
        difficultyLevel: 'EASY',
        timeLimit: 30
      },
      {
        id: '3',
        questionText: 'What is a 401(k)?',
        options: [
          'A type of credit card',
          'An employer-sponsored retirement savings plan',
          'A government bond',
          'A type of insurance'
        ],
        correctAnswer: 'An employer-sponsored retirement savings plan',
        explanation: 'A 401(k) is a retirement savings plan sponsored by an employer that allows employees to save and invest for their retirement on a tax-deferred basis.',
        category: 'Retirement Planning',
        difficultyLevel: 'MEDIUM',
        timeLimit: 30
      },
      {
        id: '4',
        questionText: 'What is the typical recommended emergency fund size?',
        options: [
          '1-2 months of expenses',
          '3-6 months of expenses',
          '1 year of expenses',
          '2 years of expenses'
        ],
        correctAnswer: '3-6 months of expenses',
        explanation: 'Financial experts typically recommend having 3-6 months of living expenses saved in an emergency fund.',
        category: 'Financial Planning',
        difficultyLevel: 'EASY',
        timeLimit: 30
      },
      {
        id: '5',
        questionText: 'What is a bear market?',
        options: [
          'A market where prices are rising',
          'A market where prices are falling by 20% or more',
          'A market with high volatility',
          'A market with low trading volume'
        ],
        correctAnswer: 'A market where prices are falling by 20% or more',
        explanation: 'A bear market is defined as a period when stock prices fall 20% or more from recent highs.',
        category: 'Market Analysis',
        difficultyLevel: 'MEDIUM',
        timeLimit: 30
      }
    ];

    let filteredQuestions = mockQuestions;

    if (category) {
      filteredQuestions = filteredQuestions.filter(q => q.category === category);
    }

    if (difficulty) {
      filteredQuestions = filteredQuestions.filter(q => q.difficultyLevel === difficulty);
    }

    // If we don't have enough questions after filtering, add more from the full set
    if (filteredQuestions.length < limit) {
      const remaining = mockQuestions.filter(q => !filteredQuestions.includes(q));
      filteredQuestions = [...filteredQuestions, ...remaining].slice(0, limit);
    }

    return filteredQuestions.slice(0, limit);
  }

  private generateRoomCode(): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    for (let i = 0; i < 6; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    
    // Ensure uniqueness
    if (this.rooms.has(result)) {
      return this.generateRoomCode();
    }
    
    return result;
  }

  private generatePlayerId(): string {
    return Math.random().toString(36).substring(2, 15);
  }

  private sanitizeRoomForClient(room: QuizRoom): QuizRoom {
    return {
      ...room,
      questions: room.questions.map(q => this.sanitizeQuestionForClient(q))
    };
  }

  private sanitizeQuestionForClient(question: Question): Question {
    // Don't send the correct answer to the client
    return {
      ...question,
      correctAnswer: '', // Hide correct answer
      explanation: '' // Hide explanation until after answer
    };
  }

  private addBotPlayers(room: QuizRoom, count: number): void {
    const botNames = [
      'InvestorBot', 'FinanceGuru', 'MarketMaster', 'WealthWizard',
      'StockSage', 'CryptoKnight', 'BondBuddy', 'DividendDuke',
      'PortfolioProf', 'RiskRanger', 'BullBear', 'TradingTitan'
    ];

    for (let i = 0; i < count; i++) {
      const botName = botNames[Math.floor(Math.random() * botNames.length)];
      const uniqueBotName = `${botName}${Math.floor(Math.random() * 1000)}`;
      
      const botPlayer: Player = {
        id: `bot_${this.generatePlayerId()}`,
        name: uniqueBotName,
        score: 0,
        correctAnswers: 0,
        totalAnswers: 0,
        joinedAt: new Date(),
        isHost: false
      };

      room.players.push(botPlayer);
      
      logger.info('Bot player added to room', {
        roomCode: room.roomCode,
        botName: uniqueBotName,
        totalPlayers: room.players.length
      });
    }

    // Emit real-time update if WebSocket is available
    if (this.io) {
      this.io.to(room.roomCode).emit('quiz:room-updated', this.sanitizeRoomForClient(room));
    }
  }

  private simulateBotAnswer(room: QuizRoom, botPlayer: Player): void {
    if (room.status !== 'IN_PROGRESS' || !room.questions[room.currentQuestion]) {
      return;
    }

    const currentQuestion = room.questions[room.currentQuestion];
    const responseTime = Math.random() * 15 + 5; // 5-20 seconds response time
    
    setTimeout(() => {
      // Bot has 70% chance to get easy questions right, 50% for medium, 30% for hard
      const difficultyMultiplier = currentQuestion.difficultyLevel === 'EASY' ? 0.7 :
                                   currentQuestion.difficultyLevel === 'MEDIUM' ? 0.5 : 0.3;
      const isCorrect = Math.random() < difficultyMultiplier;
      
      let selectedAnswer: string;
      if (isCorrect) {
        selectedAnswer = currentQuestion.correctAnswer;
      } else {
        // Select a random wrong answer
        const wrongAnswers = currentQuestion.options.filter(opt => opt !== currentQuestion.correctAnswer);
        selectedAnswer = wrongAnswers[Math.floor(Math.random() * wrongAnswers.length)];
      }

      // Simulate answer submission
      const submitRequest: SubmitAnswerRequest = {
        questionId: currentQuestion.id,
        answer: selectedAnswer,
        timeSpent: Math.floor(responseTime)
      };

      try {
        this.submitAnswer(room.roomCode, botPlayer.id, submitRequest);
      } catch (error) {
        logger.warn('Bot answer submission failed', {
          error,
          roomCode: room.roomCode,
          botName: botPlayer.name
        });
      }
    }, responseTime * 1000);
  }

  private cleanupExpiredRooms(): void {
    const now = Date.now();
    for (const [roomCode, room] of this.rooms.entries()) {
      const roomAge = now - room.createdAt.getTime();
      if (roomAge > this.ROOM_EXPIRY_TIME) {
        this.rooms.delete(roomCode);
        logger.info('Expired room cleaned up', { roomCode });
      }
    }
  }
}

export const quizArenaService = new QuizArenaService();