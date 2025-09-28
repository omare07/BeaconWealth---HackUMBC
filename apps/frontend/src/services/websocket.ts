import { io, Socket } from 'socket.io-client';
import { store } from '../store';
import {
  setConnected,
  setConnectionError,
  updatePing,
  addChatMessage,
  setCurrentRoom,
  updateRoom,
  setGameState,
  setCurrentQuestion,
  setTimeRemaining,
  updatePlayer,
  addScore,
  updateStreak,
  addXP
} from '../store/slices/quizArenaSlice';

export interface QuizWebSocketEvents {
  // Connection events
  'quiz:user-joined': (data: { success: boolean; user: any }) => void;
  'quiz:error': (data: { message: string }) => void;
  
  // Room events
  'quiz:room-created': (data: { success: boolean; roomCode: string; room: any }) => void;
  'quiz:room-joined': (data: { success: boolean; room: any }) => void;
  'quiz:room-left': (data: { success: boolean }) => void;
  'quiz:room-updated': (room: any) => void;
  'quiz:player-joined': (data: { playerName: string; room: any }) => void;
  'quiz:player-left': (data: { playerName: string; socketId: string }) => void;
  'quiz:player-disconnected': (data: { playerName: string; socketId: string }) => void;
  
  // Game events
  'quiz:game-started': (data: { question: any; roomCode: string }) => void;
  'quiz:game-finished': (data: { leaderboard: any[] }) => void;
  'quiz:next-question': (data: { question: any }) => void;
  'quiz:current-question': (data: { question: any }) => void;
  'quiz:answer-result': (data: { correct: boolean; score: number; leaderboard: any[] }) => void;
  'quiz:leaderboard-updated': (data: { leaderboard: any[] }) => void;
}

export class QuizWebSocketService {
  private socket: Socket | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 1000;
  private isConnecting = false;
  private currentUser: { name: string } | null = null;

  constructor() {
    this.setupEventListeners();
  }

  connect(serverUrl?: string): Promise<void> {
    // Use environment variable or fallback to default
    const wsUrl = serverUrl || import.meta.env.VITE_SOCKET_URL || 'http://localhost:8080';
    
    return new Promise((resolve, reject) => {
      // If already connected, resolve immediately
      if (this.socket?.connected) {
        store.dispatch(setConnected(true));
        resolve();
        return;
      }

      // If connection is in progress, wait for it
      if (this.isConnecting) {
        // Wait for existing connection attempt
        const checkConnection = () => {
          if (this.socket?.connected) {
            resolve();
          } else if (!this.isConnecting) {
            reject(new Error('Connection failed'));
          } else {
            setTimeout(checkConnection, 100);
          }
        };
        checkConnection();
        return;
      }

      this.isConnecting = true;

      try {
        // Disconnect existing socket if any
        if (this.socket) {
          this.socket.disconnect();
          this.socket = null;
        }

        this.socket = io(wsUrl, {
          transports: ['websocket', 'polling'],
          timeout: 10000,
          reconnection: true,
          reconnectionAttempts: this.maxReconnectAttempts,
          reconnectionDelay: this.reconnectDelay,
          forceNew: true,
        });

        this.socket.on('connect', () => {
          console.log('Connected to Quiz Arena WebSocket');
          this.isConnecting = false;
          this.reconnectAttempts = 0;
          store.dispatch(setConnected(true));
          store.dispatch(setConnectionError(null));
          resolve();
        });

        this.socket.on('connect_error', (error) => {
          console.error('Quiz Arena WebSocket connection error:', error);
          this.isConnecting = false;
          store.dispatch(setConnected(false));
          store.dispatch(setConnectionError(error.message));
          reject(error);
        });

        this.socket.on('disconnect', (reason) => {
          console.log('Disconnected from Quiz Arena WebSocket:', reason);
          this.isConnecting = false;
          store.dispatch(setConnected(false));
          
          if (reason === 'io server disconnect') {
            // Server disconnected, try to reconnect
            this.handleReconnection();
          }
        });

        this.setupQuizEventListeners();

      } catch (error) {
        this.isConnecting = false;
        console.error('Failed to create WebSocket connection:', error);
        reject(error);
      }
    });
  }
  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
    store.dispatch(setConnected(false));
    this.currentUser = null;
  }

  private handleReconnection(): void {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      const delay = this.reconnectDelay * Math.pow(2, this.reconnectAttempts - 1);
      
      setTimeout(() => {
        console.log(`Attempting to reconnect (${this.reconnectAttempts}/${this.maxReconnectAttempts})...`);
        this.connect().catch(console.error);
      }, delay);
    } else {
      store.dispatch(setConnectionError('Failed to reconnect after multiple attempts'));
    }
  }

  private setupEventListeners(): void {
    // Ping interval to keep connection alive
    setInterval(() => {
      if (this.socket?.connected) {
        store.dispatch(updatePing());
      }
    }, 30000);
  }

  private setupQuizEventListeners(): void {
    if (!this.socket) return;

    // Connection events
    this.socket.on('quiz:user-joined', (data) => {
      console.log('User joined:', data);
    });

    this.socket.on('quiz:error', (data) => {
      console.error('Quiz error:', data.message);
      store.dispatch(setConnectionError(data.message));
    });

    // Room events
    this.socket.on('quiz:room-created', (data) => {
      console.log('Room created:', data);
      if (data.success && data.room) {
        store.dispatch(setCurrentRoom(this.transformRoom(data.room)));
        store.dispatch(setGameState('waiting'));
      }
    });

    this.socket.on('quiz:room-joined', (data) => {
      console.log('Room joined:', data);
      if (data.success && data.room) {
        store.dispatch(setCurrentRoom(this.transformRoom(data.room)));
        store.dispatch(setGameState('waiting'));
      }
    });

    this.socket.on('quiz:room-left', (data) => {
      console.log('Room left:', data);
      if (data.success) {
        store.dispatch(setCurrentRoom(null));
        store.dispatch(setGameState('lobby'));
      }
    });

    this.socket.on('quiz:room-updated', (room) => {
      console.log('Room updated:', room);
      store.dispatch(updateRoom(this.transformRoom(room)));
    });

    this.socket.on('quiz:player-joined', (data) => {
      console.log('Player joined:', data);
      if (data.room) {
        store.dispatch(updateRoom(this.transformRoom(data.room)));
      }
      
      // Add system message
      store.dispatch(addChatMessage({
        id: Date.now().toString(),
        playerId: 'system',
        username: 'System',
        message: `${data.playerName} joined the room`,
        timestamp: new Date(),
        type: 'system'
      }));
    });

    this.socket.on('quiz:player-left', (data) => {
      console.log('Player left:', data);
      
      // Add system message
      store.dispatch(addChatMessage({
        id: Date.now().toString(),
        playerId: 'system',
        username: 'System',
        message: `${data.playerName} left the room`,
        timestamp: new Date(),
        type: 'system'
      }));
    });

    this.socket.on('quiz:player-disconnected', (data) => {
      console.log('Player disconnected:', data);
      
      // Add system message
      store.dispatch(addChatMessage({
        id: Date.now().toString(),
        playerId: 'system',
        username: 'System',
        message: `${data.playerName} disconnected`,
        timestamp: new Date(),
        type: 'system'
      }));
    });

    // Game events
    this.socket.on('quiz:game-started', (data) => {
      console.log('Game started:', data);
      if (data.question) {
        store.dispatch(setCurrentQuestion(this.transformQuestion(data.question)));
        store.dispatch(setGameState('question'));
      }
    });

    this.socket.on('quiz:game-finished', (data) => {
      console.log('Game finished:', data);
      store.dispatch(setGameState('final_results'));
    });

    this.socket.on('quiz:next-question', (data) => {
      console.log('Next question:', data);
      if (data.question) {
        store.dispatch(setCurrentQuestion(this.transformQuestion(data.question)));
        store.dispatch(setGameState('question'));
      }
    });

    this.socket.on('quiz:current-question', (data) => {
      console.log('Current question:', data);
      if (data.question) {
        store.dispatch(setCurrentQuestion(this.transformQuestion(data.question)));
      }
    });

    this.socket.on('quiz:answer-result', (data) => {
      console.log('Answer result:', data);
      if (data.correct) {
        store.dispatch(addScore(data.score));
        store.dispatch(addXP(data.score / 10)); // Convert score to XP
      }
      store.dispatch(setGameState('answer_reveal'));
    });

    this.socket.on('quiz:leaderboard-updated', (data) => {
      console.log('Leaderboard updated:', data);
      // The leaderboard update is handled by room updates
    });
  }

  // Public methods for emitting events
  joinUser(name: string): void {
    if (!this.socket?.connected) {
      throw new Error('Not connected to server');
    }
    
    this.currentUser = { name };
    this.socket.emit('quiz:join-user', { name });
  }

  createRoom(data: {
    playerName: string;
    category?: string;
    difficulty?: 'EASY' | 'MEDIUM' | 'HARD';
    maxPlayers?: number;
    timeLimit?: number;
  }): void {
    if (!this.socket?.connected) {
      throw new Error('Not connected to server');
    }
    
    this.socket.emit('quiz:create-room', data);
  }

  joinRoom(roomCode: string, playerName: string): void {
    if (!this.socket?.connected) {
      throw new Error('Not connected to server');
    }
    
    this.socket.emit('quiz:join-room', { roomCode, playerName });
  }

  leaveRoom(): void {
    if (!this.socket?.connected) {
      throw new Error('Not connected to server');
    }
    
    this.socket.emit('quiz:leave-room');
  }

  startGame(roomCode: string): void {
    if (!this.socket?.connected) {
      throw new Error('Not connected to server');
    }
    
    this.socket.emit('quiz:start-game', { roomCode });
  }

  submitAnswer(questionId: string, answer: string, timeSpent: number): void {
    if (!this.socket?.connected) {
      throw new Error('Not connected to server');
    }
    
    this.socket.emit('quiz:submit-answer', { questionId, answer, timeSpent });
  }

  requestNextQuestion(): void {
    if (!this.socket?.connected) {
      throw new Error('Not connected to server');
    }
    
    this.socket.emit('quiz:next-question');
  }

  // Helper methods to transform data between backend and frontend formats
  private transformRoom(backendRoom: any): any {
    const hostPlayer = backendRoom.players?.find((p: any) => p.isHost);
    const currentQuestionIndex = backendRoom.currentQuestion || 0;
    const currentQuestion = backendRoom.questions?.[currentQuestionIndex];
    
    return {
      id: backendRoom.roomCode,
      name: `Quiz Room ${backendRoom.roomCode}`,
      hostId: hostPlayer?.id || '',
      players: (backendRoom.players || []).map((p: any, index: number) => ({
        id: p.id,
        username: p.name,
        avatar: '🎯',
        score: p.score || 0,
        isReady: true,
        isConnected: true,
        answeredAt: p.joinedAt ? new Date(p.joinedAt) : undefined,
        streak: 0,
        powerUps: [],
        rank: index + 1
      })),
      maxPlayers: backendRoom.settings?.maxPlayers || 4,
      isPrivate: false,
      status: backendRoom.status?.toLowerCase() || 'waiting',
      settings: {
        questionCount: backendRoom.totalQuestions || 10,
        timePerQuestion: backendRoom.settings?.timeLimit || 30,
        difficulty: backendRoom.settings?.difficulty?.toLowerCase() || 'mixed',
        categories: [backendRoom.settings?.category || 'general'],
        powerUpsEnabled: false,
        spectatorMode: false,
      },
      currentQuestion: currentQuestion ? this.transformQuestion(currentQuestion) : undefined,
      questionNumber: currentQuestionIndex + 1,
      timeRemaining: backendRoom.settings?.timeLimit || 30,
      createdAt: backendRoom.createdAt ? new Date(backendRoom.createdAt) : new Date(),
      startedAt: backendRoom.startedAt ? new Date(backendRoom.startedAt) : undefined,
      finishedAt: backendRoom.finishedAt ? new Date(backendRoom.finishedAt) : undefined,
    };
  }

  private transformQuestion(backendQuestion: any): any {
    // Handle the case where correctAnswer might be empty (sanitized by backend)
    let correctAnswerIndex = -1;
    if (backendQuestion.correctAnswer && backendQuestion.options) {
      correctAnswerIndex = backendQuestion.options.indexOf(backendQuestion.correctAnswer);
    }
    
    return {
      id: backendQuestion.id,
      text: backendQuestion.questionText,
      options: backendQuestion.options || [],
      correctAnswer: correctAnswerIndex,
      explanation: backendQuestion.explanation || '',
      category: backendQuestion.category || 'General',
      difficulty: backendQuestion.difficultyLevel?.toLowerCase() || 'easy',
      timeLimit: backendQuestion.timeLimit || 30,
      points: 100,
      image: undefined,
    };
  }

  // Getters
  get isConnected(): boolean {
    return this.socket?.connected || false;
  }

  get currentUserName(): string | null {
    return this.currentUser?.name || null;
  }
}

// Export singleton instance
export const quizWebSocketService = new QuizWebSocketService();