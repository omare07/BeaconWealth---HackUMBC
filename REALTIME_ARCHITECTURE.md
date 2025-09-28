# BeaconWealth - Real-time Communication Architecture

## Real-time Communication Overview

### Quiz Arena Real-time Requirements
The Quiz Arena module requires sophisticated real-time communication to support:
- **Multiplayer Game Sessions**: Synchronized gameplay across multiple participants
- **Live Chat**: Real-time messaging during games
- **Room Management**: Dynamic room creation, joining, and leaving
- **Game State Synchronization**: Consistent game state across all clients
- **Leaderboard Updates**: Live score updates and rankings
- **Spectator Mode**: Real-time viewing of ongoing games

## WebSocket Architecture

### Socket.IO Implementation Strategy

#### 1. Server-Side Architecture
```typescript
// Socket.IO server configuration
import { Server } from 'socket.io';
import { createAdapter } from '@socket.io/redis-adapter';
import { createClient } from 'redis';

class QuizArenaSocketServer {
  private io: Server;
  private redisClient: ReturnType<typeof createClient>;
  private redisPub: ReturnType<typeof createClient>;
  private redisSub: ReturnType<typeof createClient>;

  constructor(httpServer: any) {
    this.initializeRedisClients();
    this.initializeSocketServer(httpServer);
    this.setupEventHandlers();
  }

  private initializeRedisClients(): void {
    this.redisClient = createClient({ url: process.env.REDIS_URL });
    this.redisPub = createClient({ url: process.env.REDIS_URL });
    this.redisSub = createClient({ url: process.env.REDIS_URL });
  }

  private initializeSocketServer(httpServer: any): void {
    this.io = new Server(httpServer, {
      cors: {
        origin: process.env.FRONTEND_URL,
        methods: ['GET', 'POST'],
        credentials: true
      },
      transports: ['websocket', 'polling'],
      pingTimeout: 60000,
      pingInterval: 25000,
      upgradeTimeout: 10000,
      maxHttpBufferSize: 1e6, // 1MB
      allowEIO3: true
    });

    // Use Redis adapter for horizontal scaling
    this.io.adapter(createAdapter(this.redisPub, this.redisSub));
  }

  private setupEventHandlers(): void {
    this.io.use(this.authenticationMiddleware.bind(this));
    this.io.use(this.rateLimitingMiddleware.bind(this));
    
    this.io.on('connection', this.handleConnection.bind(this));
  }

  private async authenticationMiddleware(socket: any, next: Function): Promise<void> {
    try {
      const token = socket.handshake.auth.token;
      const user = await this.validateToken(token);
      socket.userId = user.id;
      socket.userRole = user.role;
      next();
    } catch (error) {
      next(new Error('Authentication failed'));
    }
  }

  private async rateLimitingMiddleware(socket: any, next: Function): Promise<void> {
    const key = `socket_rate_limit:${socket.userId}`;
    const current = await this.redisClient.incr(key);
    
    if (current === 1) {
      await this.redisClient.expire(key, 60); // 1 minute window
    }
    
    if (current > 100) { // 100 events per minute
      next(new Error('Rate limit exceeded'));
    } else {
      next();
    }
  }

  private handleConnection(socket: any): void {
    console.log(`User ${socket.userId} connected`);
    
    // Register event handlers
    socket.on('join_room', this.handleJoinRoom.bind(this, socket));
    socket.on('leave_room', this.handleLeaveRoom.bind(this, socket));
    socket.on('create_room', this.handleCreateRoom.bind(this, socket));
    socket.on('start_game', this.handleStartGame.bind(this, socket));
    socket.on('submit_answer', this.handleSubmitAnswer.bind(this, socket));
    socket.on('send_chat_message', this.handleChatMessage.bind(this, socket));
    socket.on('disconnect', this.handleDisconnect.bind(this, socket));
    
    // Error handling
    socket.on('error', this.handleError.bind(this, socket));
  }
}
```

#### 2. Room Management System
```typescript
interface GameRoom {
  id: string;
  name: string;
  createdBy: string;
  maxPlayers: number;
  currentPlayers: string[];
  spectators: string[];
  status: 'waiting' | 'in_progress' | 'finished';
  gameSession?: GameSession;
  settings: RoomSettings;
  createdAt: Date;
}

interface GameSession {
  id: string;
  roomId: string;
  questions: Question[];
  currentQuestionIndex: number;
  questionStartTime: Date;
  playerAnswers: Map<string, PlayerAnswer>;
  scores: Map<string, number>;
  status: 'starting' | 'question_active' | 'question_ended' | 'game_finished';
}

class RoomManager {
  private rooms: Map<string, GameRoom> = new Map();
  private userRooms: Map<string, string> = new Map(); // userId -> roomId

  async createRoom(userId: string, roomData: CreateRoomData): Promise<GameRoom> {
    const roomId = generateUniqueId();
    const room: GameRoom = {
      id: roomId,
      name: roomData.name,
      createdBy: userId,
      maxPlayers: roomData.maxPlayers,
      currentPlayers: [userId],
      spectators: [],
      status: 'waiting',
      settings: roomData.settings,
      createdAt: new Date()
    };

    this.rooms.set(roomId, room);
    this.userRooms.set(userId, roomId);

    // Persist to database
    await this.saveRoomToDatabase(room);
    
    // Broadcast room creation
    this.broadcastRoomListUpdate();
    
    return room;
  }

  async joinRoom(userId: string, roomId: string, asSpectator: boolean = false): Promise<JoinRoomResult> {
    const room = this.rooms.get(roomId);
    if (!room) {
      throw new Error('Room not found');
    }

    if (room.status === 'in_progress' && !asSpectator) {
      throw new Error('Game already in progress');
    }

    if (!asSpectator && room.currentPlayers.length >= room.maxPlayers) {
      throw new Error('Room is full');
    }

    // Remove user from previous room if any
    await this.leaveCurrentRoom(userId);

    if (asSpectator) {
      room.spectators.push(userId);
    } else {
      room.currentPlayers.push(userId);
    }

    this.userRooms.set(userId, roomId);
    
    // Update database
    await this.updateRoomInDatabase(room);
    
    return {
      success: true,
      room,
      role: asSpectator ? 'spectator' : 'player'
    };
  }

  async leaveRoom(userId: string, roomId: string): Promise<void> {
    const room = this.rooms.get(roomId);
    if (!room) return;

    // Remove from players or spectators
    room.currentPlayers = room.currentPlayers.filter(id => id !== userId);
    room.spectators = room.spectators.filter(id => id !== userId);
    
    this.userRooms.delete(userId);

    // If room is empty or creator left, clean up
    if (room.currentPlayers.length === 0 || room.createdBy === userId) {
      await this.deleteRoom(roomId);
    } else {
      await this.updateRoomInDatabase(room);
    }

    this.broadcastRoomUpdate(roomId);
  }

  private async broadcastRoomListUpdate(): Promise<void> {
    const publicRooms = Array.from(this.rooms.values())
      .filter(room => !room.settings.isPrivate)
      .map(room => this.sanitizeRoomForPublic(room));
    
    this.io.emit('room_list_updated', publicRooms);
  }
}
```

#### 3. Game Session Management
```typescript
class GameSessionManager {
  private activeSessions: Map<string, GameSession> = new Map();
  private questionTimers: Map<string, NodeJS.Timeout> = new Map();

  async startGame(roomId: string, questions: Question[]): Promise<GameSession> {
    const session: GameSession = {
      id: generateUniqueId(),
      roomId,
      questions: this.shuffleQuestions(questions),
      currentQuestionIndex: 0,
      questionStartTime: new Date(),
      playerAnswers: new Map(),
      scores: new Map(),
      status: 'starting'
    };

    this.activeSessions.set(roomId, session);
    
    // Notify all participants
    this.io.to(roomId).emit('game_started', {
      sessionId: session.id,
      totalQuestions: questions.length,
      timePerQuestion: 30000 // 30 seconds
    });

    // Start first question after countdown
    setTimeout(() => {
      this.startQuestion(roomId);
    }, 5000); // 5 second countdown

    return session;
  }

  private startQuestion(roomId: string): void {
    const session = this.activeSessions.get(roomId);
    if (!session) return;

    const currentQuestion = session.questions[session.currentQuestionIndex];
    session.questionStartTime = new Date();
    session.status = 'question_active';
    session.playerAnswers.clear();

    // Send question to all participants
    this.io.to(roomId).emit('question_started', {
      questionIndex: session.currentQuestionIndex + 1,
      totalQuestions: session.questions.length,
      question: {
        id: currentQuestion.id,
        text: currentQuestion.questionText,
        options: currentQuestion.options,
        timeLimit: 30000
      },
      startTime: session.questionStartTime.toISOString()
    });

    // Set timer for question end
    const timer = setTimeout(() => {
      this.endQuestion(roomId);
    }, 30000);

    this.questionTimers.set(roomId, timer);
  }

  async submitAnswer(roomId: string, userId: string, answer: string): Promise<AnswerResult> {
    const session = this.activeSessions.get(roomId);
    if (!session || session.status !== 'question_active') {
      throw new Error('No active question');
    }

    if (session.playerAnswers.has(userId)) {
      throw new Error('Answer already submitted');
    }

    const currentQuestion = session.questions[session.currentQuestionIndex];
    const responseTime = Date.now() - session.questionStartTime.getTime();
    const isCorrect = answer === currentQuestion.correctAnswer;
    
    // Calculate points based on correctness and speed
    const points = this.calculatePoints(isCorrect, responseTime, 30000);
    
    const playerAnswer: PlayerAnswer = {
      userId,
      answer,
      isCorrect,
      responseTime,
      points,
      submittedAt: new Date()
    };

    session.playerAnswers.set(userId, playerAnswer);
    
    // Update player score
    const currentScore = session.scores.get(userId) || 0;
    session.scores.set(userId, currentScore + points);

    // Broadcast answer submission (without revealing correctness)
    this.io.to(roomId).emit('answer_submitted', {
      userId,
      playerCount: session.playerAnswers.size,
      totalPlayers: this.getRoomPlayerCount(roomId)
    });

    // Check if all players have answered
    const room = await this.getRoomById(roomId);
    if (session.playerAnswers.size >= room.currentPlayers.length) {
      this.endQuestion(roomId);
    }

    return {
      success: true,
      points,
      isCorrect,
      responseTime
    };
  }

  private endQuestion(roomId: string): void {
    const session = this.activeSessions.get(roomId);
    if (!session) return;

    // Clear question timer
    const timer = this.questionTimers.get(roomId);
    if (timer) {
      clearTimeout(timer);
      this.questionTimers.delete(roomId);
    }

    session.status = 'question_ended';
    const currentQuestion = session.questions[session.currentQuestionIndex];

    // Prepare results for broadcast
    const questionResults = {
      questionIndex: session.currentQuestionIndex + 1,
      correctAnswer: currentQuestion.correctAnswer,
      explanation: currentQuestion.explanation,
      playerResults: Array.from(session.playerAnswers.entries()).map(([userId, answer]) => ({
        userId,
        isCorrect: answer.isCorrect,
        responseTime: answer.responseTime,
        points: answer.points
      })),
      leaderboard: this.generateLeaderboard(session.scores)
    };

    // Broadcast question results
    this.io.to(roomId).emit('question_ended', questionResults);

    // Move to next question or end game
    setTimeout(() => {
      if (session.currentQuestionIndex < session.questions.length - 1) {
        session.currentQuestionIndex++;
        this.startQuestion(roomId);
      } else {
        this.endGame(roomId);
      }
    }, 5000); // 5 second break between questions
  }

  private endGame(roomId: string): void {
    const session = this.activeSessions.get(roomId);
    if (!session) return;

    session.status = 'game_finished';
    
    const finalResults = {
      sessionId: session.id,
      finalLeaderboard: this.generateLeaderboard(session.scores),
      gameStats: this.generateGameStats(session),
      achievements: this.calculateAchievements(session)
    };

    // Broadcast final results
    this.io.to(roomId).emit('game_ended', finalResults);

    // Clean up session
    this.activeSessions.delete(roomId);
    
    // Update room status
    this.updateRoomStatus(roomId, 'finished');
    
    // Save game results to database
    this.saveGameResults(session, finalResults);
  }

  private calculatePoints(isCorrect: boolean, responseTime: number, timeLimit: number): number {
    if (!isCorrect) return 0;
    
    // Base points for correct answer
    const basePoints = 100;
    
    // Speed bonus (up to 50% more points for fast answers)
    const speedRatio = Math.max(0, (timeLimit - responseTime) / timeLimit);
    const speedBonus = Math.floor(basePoints * 0.5 * speedRatio);
    
    return basePoints + speedBonus;
  }
}
```

#### 4. Real-time Chat System
```typescript
class ChatManager {
  private chatHistory: Map<string, ChatMessage[]> = new Map();
  private readonly maxMessagesPerRoom = 100;

  async handleChatMessage(socket: any, data: ChatMessageData): Promise<void> {
    const { roomId, message, type = 'text' } = data;
    
    // Validate and sanitize message
    const sanitizedMessage = this.sanitizeMessage(message);
    if (!sanitizedMessage || sanitizedMessage.length > 500) {
      socket.emit('chat_error', { error: 'Invalid message' });
      return;
    }

    // Check if user is in the room
    if (!this.isUserInRoom(socket.userId, roomId)) {
      socket.emit('chat_error', { error: 'Not in room' });
      return;
    }

    // Rate limiting for chat messages
    if (!(await this.checkChatRateLimit(socket.userId))) {
      socket.emit('chat_error', { error: 'Rate limit exceeded' });
      return;
    }

    const chatMessage: ChatMessage = {
      id: generateUniqueId(),
      userId: socket.userId,
      username: socket.username,
      message: sanitizedMessage,
      type,
      timestamp: new Date(),
      roomId
    };

    // Store message
    this.addMessageToHistory(roomId, chatMessage);
    
    // Broadcast to room
    this.io.to(roomId).emit('chat_message', {
      id: chatMessage.id,
      userId: chatMessage.userId,
      username: chatMessage.username,
      message: chatMessage.message,
      type: chatMessage.type,
      timestamp: chatMessage.timestamp.toISOString()
    });

    // Save to database for persistence
    await this.saveChatMessage(chatMessage);
  }

  private sanitizeMessage(message: string): string {
    return message
      .trim()
      .replace(/[<>]/g, '') // Remove HTML tags
      .replace(/javascript:/gi, '') // Remove javascript: protocol
      .substring(0, 500); // Limit length
  }

  private async checkChatRateLimit(userId: string): Promise<boolean> {
    const key = `chat_rate_limit:${userId}`;
    const current = await this.redisClient.incr(key);
    
    if (current === 1) {
      await this.redisClient.expire(key, 60); // 1 minute window
    }
    
    return current <= 30; // 30 messages per minute
  }

  private addMessageToHistory(roomId: string, message: ChatMessage): void {
    if (!this.chatHistory.has(roomId)) {
      this.chatHistory.set(roomId, []);
    }
    
    const history = this.chatHistory.get(roomId)!;
    history.push(message);
    
    // Keep only recent messages
    if (history.length > this.maxMessagesPerRoom) {
      history.splice(0, history.length - this.maxMessagesPerRoom);
    }
  }
}
```

## Client-Side Real-time Implementation

### React Socket.IO Integration
```typescript
// Socket context provider
import { createContext, useContext, useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';

interface SocketContextType {
  socket: Socket | null;
  isConnected: boolean;
  joinRoom: (roomId: string) => void;
  leaveRoom: (roomId: string) => void;
  sendChatMessage: (roomId: string, message: string) => void;
  submitAnswer: (roomId: string, answer: string) => void;
}

const SocketContext = createContext<SocketContextType | null>(null);

export const SocketProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const { user, token } = useAuth();

  useEffect(() => {
    if (user && token) {
      const newSocket = io(process.env.REACT_APP_SOCKET_URL!, {
        auth: { token },
        transports: ['websocket', 'polling'],
        upgrade: true,
        rememberUpgrade: true
      });

      newSocket.on('connect', () => {
        setIsConnected(true);
        console.log('Connected to server');
      });

      newSocket.on('disconnect', () => {
        setIsConnected(false);
        console.log('Disconnected from server');
      });

      newSocket.on('connect_error', (error) => {
        console.error('Connection error:', error);
        setIsConnected(false);
      });

      setSocket(newSocket);

      return () => {
        newSocket.close();
      };
    }
  }, [user, token]);

  const joinRoom = useCallback((roomId: string) => {
    if (socket) {
      socket.emit('join_room', { roomId });
    }
  }, [socket]);

  const leaveRoom = useCallback((roomId: string) => {
    if (socket) {
      socket.emit('leave_room', { roomId });
    }
  }, [socket]);

  const sendChatMessage = useCallback((roomId: string, message: string) => {
    if (socket) {
      socket.emit('send_chat_message', { roomId, message });
    }
  }, [socket]);

  const submitAnswer = useCallback((roomId: string, answer: string) => {
    if (socket) {
      socket.emit('submit_answer', { roomId, answer });
    }
  }, [socket]);

  const value = {
    socket,
    isConnected,
    joinRoom,
    leaveRoom,
    sendChatMessage,
    submitAnswer
  };

  return (
    <SocketContext.Provider value={value}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
};
```

### Real-time Game Component
```typescript
// Quiz game component with real-time features
import { useEffect, useState } from 'react';
import { useSocket } from '../contexts/SocketContext';

interface GameState {
  sessionId: string | null;
  currentQuestion: Question | null;
  questionIndex: number;
  totalQuestions: number;
  timeRemaining: number;
  playerAnswers: Map<string, boolean>;
  leaderboard: LeaderboardEntry[];
  gameStatus: 'waiting' | 'starting' | 'question_active' | 'question_ended' | 'finished';
}

export const QuizGameComponent: React.FC<{ roomId: string }> = ({ roomId }) => {
  const { socket, isConnected } = useSocket();
  const [gameState, setGameState] = useState<GameState>({
    sessionId: null,
    currentQuestion: null,
    questionIndex: 0,
    totalQuestions: 0,
    timeRemaining: 0,
    playerAnswers: new Map(),
    leaderboard: [],
    gameStatus: 'waiting'
  });
  const [selectedAnswer, setSelectedAnswer] = useState<string>('');
  const [hasSubmitted, setHasSubmitted] = useState(false);

  useEffect(() => {
    if (!socket) return;

    // Game event listeners
    socket.on('game_started', handleGameStarted);
    socket.on('question_started', handleQuestionStarted);
    socket.on('question_ended', handleQuestionEnded);
    socket.on('game_ended', handleGameEnded);
    socket.on('answer_submitted', handleAnswerSubmitted);

    return () => {
      socket.off('game_started');
      socket.off('question_started');
      socket.off('question_ended');
      socket.off('game_ended');
      socket.off('answer_submitted');
    };
  }, [socket]);

  const handleGameStarted = (data: any) => {
    setGameState(prev => ({
      ...prev,
      sessionId: data.sessionId,
      totalQuestions: data.totalQuestions,
      gameStatus: 'starting'
    }));
  };

  const handleQuestionStarted = (data: any) => {
    setGameState(prev => ({
      ...prev,
      currentQuestion: data.question,
      questionIndex: data.questionIndex,
      timeRemaining: 30,
      gameStatus: 'question_active',
      playerAnswers: new Map()
    }));
    setSelectedAnswer('');
    setHasSubmitted(false);
    
    // Start countdown timer
    startCountdownTimer();
  };

  const handleQuestionEnded = (data: any) => {
    setGameState(prev => ({
      ...prev,
      gameStatus: 'question_ended',
      leaderboard: data.leaderboard
    }));
  };

  const handleGameEnded = (data: any) => {
    setGameState(prev => ({
      ...prev,
      gameStatus: 'finished',
      leaderboard: data.finalLeaderboard
    }));
  };

  const handleAnswerSubmitted = (data: any) => {
    setGameState(prev => ({
      ...prev,
      playerAnswers: new Map(prev.playerAnswers).set(data.userId, true)
    }));
  };

  const startCountdownTimer = () => {
    const timer = setInterval(() => {
      setGameState(prev => {
        const newTime = prev.timeRemaining - 1;
        if (newTime <= 0) {
          clearInterval(timer);
          return { ...prev, timeRemaining: 0 };
        }
        return { ...prev, timeRemaining: newTime };
      });
    }, 1000);
  };

  const submitAnswer = () => {
    if (!selectedAnswer || hasSubmitted || !socket) return;
    
    socket.emit('submit_answer', { roomId, answer: selectedAnswer });
    setHasSubmitted(true);
  };

  return (
    <div className="quiz-game">
      {gameState.gameStatus === 'question_active' && gameState.currentQuestion && (
        <div className="question-container">
          <div className="question-header">
            <span>Question {gameState.questionIndex} of {gameState.totalQuestions}</span>
            <span className="timer">{gameState.timeRemaining}s</span>
          </div>
          
          <div className="question-text">
            {gameState.currentQuestion.text}
          </div>
          
          <div className="answer-options">
            {gameState.currentQuestion.options.map((option, index) => (
              <button
                key={index}
                className={`answer-option ${selectedAnswer === option ? 'selected' : ''}`}
                onClick={() => setSelectedAnswer(option)}
                disabled={hasSubmitted}
              >
                {option}
              </button>
            ))}
          </div>
          
          <button
            className="submit-answer"
            onClick={submitAnswer}
            disabled={!selectedAnswer || hasSubmitted}
          >
            {hasSubmitted ? 'Answer Submitted' : 'Submit Answer'}
          </button>
        </div>
      )}
      
      {gameState.gameStatus === 'question_ended' && (
        <div className="question-results">
          <h3>Question Results</h3>
          <div className="leaderboard">
            {gameState.leaderboard.map((entry, index) => (
              <div key={entry.userId} className="leaderboard-entry">
                <span>#{index + 1}</span>
                <span>{entry.username}</span>
                <span>{entry.score} points</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
```

## Performance Optimization

### Connection Management
```typescript
// Connection pooling and optimization
class ConnectionManager {
  private connectionPool: Map<string, Socket> = new Map();
  private readonly maxConnections = 10000;
  private readonly connectionTimeout = 60000; // 1 minute

  optimizeConnection(socket: Socket): void {
    // Enable compression
    socket.compress(true);
    
    // Set binary support
    socket.binary(true);
    
    // Configure heartbeat
    socket.on('ping', () => {
      socket.emit('pong');
    });
    
    // Monitor connection health
    this.monitorConnectionHealth(socket);
  }

  private monitorConnectionHealth(socket: Socket): void {
    const healthCheck = setInterval(() => {
      if (!socket.connected) {
        clearInterval(healthCheck);
        return;
      }
      
      socket.emit('health_check', Date.now());
    }, 30000); // Every 30 seconds
  }
}
```

### Message Optimization
```typescript
// Message batching and compression
class MessageOptimizer {
  private messageQueue: Map<string, any[]> = new Map();
  private batchTimer: NodeJS.Timeout | null = null;

  queueMessage(roomId: string, message: any): void {
    if (!this.messageQueue.has(roomId)) {
      this.messageQueue.set(roomId, []);
    }
    
    this.messageQueue.get(roomId)!.push(message);
    
    // Start batch timer if not already running
    if (!this.batchTimer) {
      this.batchTimer = setTimeout(() => {
        this.flushMessageQueue();
      }, 100); // 100ms batching window
    }
  }

  private flushMessageQueue(): void {
    for (const [roomId, messages] of this.messageQueue.entries()) {
      if (messages.length > 0) {
        this.io.to(roomId).emit('batch_update', {
          messages,
          timestamp: Date.now()
        });
      }
    }
    
    this.messageQueue.clear();
    this.batchTimer = null;
  }
}
```

This comprehensive real-time architecture ensures smooth, scalable, and reliable multiplayer functionality for the Quiz Arena module while maintaining excellent performance and user experience.