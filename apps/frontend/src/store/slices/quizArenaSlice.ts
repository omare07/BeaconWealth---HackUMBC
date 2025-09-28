import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface Player {
  id: string;
  username: string;
  avatar?: string;
  score: number;
  isReady: boolean;
  isConnected: boolean;
  answeredAt?: Date;
  streak: number;
  powerUps: PowerUp[];
  rank: number;
}

export interface PowerUp {
  id: string;
  type: 'freeze_time' | 'double_points' | 'skip_question' | 'reveal_answer' | 'steal_points';
  name: string;
  description: string;
  cost: number;
  duration?: number; // in seconds
  usesRemaining: number;
}

export interface Question {
  id: string;
  text: string;
  options: string[];
  correctAnswer: number;
  explanation?: string;
  category: string;
  difficulty: 'easy' | 'medium' | 'hard';
  timeLimit: number; // in seconds
  points: number;
  image?: string;
}

export interface GameRoom {
  id: string;
  name: string;
  hostId: string;
  players: Player[];
  maxPlayers: number;
  isPrivate: boolean;
  password?: string;
  status: 'waiting' | 'starting' | 'in_progress' | 'finished';
  settings: {
    questionCount: number;
    timePerQuestion: number;
    difficulty: 'mixed' | 'easy' | 'medium' | 'hard';
    categories: string[];
    powerUpsEnabled: boolean;
    spectatorMode: boolean;
  };
  currentQuestion?: Question;
  questionNumber: number;
  timeRemaining: number;
  createdAt: Date;
  startedAt?: Date;
  finishedAt?: Date;
}

export interface GameResult {
  gameId: string;
  roomName: string;
  players: {
    playerId: string;
    username: string;
    finalScore: number;
    rank: number;
    correctAnswers: number;
    totalAnswers: number;
    averageResponseTime: number;
    powerUpsUsed: number;
  }[];
  duration: number;
  questionsAsked: number;
  createdAt: Date;
}

export interface LeaderboardEntry {
  rank: number;
  playerId: string;
  username: string;
  avatar?: string;
  totalScore: number;
  gamesPlayed: number;
  gamesWon: number;
  winRate: number;
  averageScore: number;
  bestStreak: number;
  totalCorrectAnswers: number;
  totalQuestions: number;
  accuracy: number;
  level: number;
  xp: number;
  achievements: string[];
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  unlockedAt?: Date;
  progress?: {
    current: number;
    target: number;
  };
}

interface QuizArenaState {
  // Room management
  availableRooms: GameRoom[];
  currentRoom: GameRoom | null;
  isLoadingRooms: boolean;
  roomError: string | null;
  
  // Game state
  currentPlayer: Player | null;
  gameState: 'lobby' | 'waiting' | 'question' | 'answer_reveal' | 'results' | 'final_results';
  selectedAnswer: number | null;
  hasAnswered: boolean;
  questionStartTime: Date | null;
  
  // Real-time updates
  isConnected: boolean;
  connectionError: string | null;
  lastPing: Date | null;
  
  // Chat
  chatMessages: {
    id: string;
    playerId: string;
    username: string;
    message: string;
    timestamp: Date;
    type: 'chat' | 'system' | 'powerup';
  }[];
  isChatOpen: boolean;
  
  // Leaderboard
  leaderboard: LeaderboardEntry[];
  isLoadingLeaderboard: boolean;
  leaderboardError: string | null;
  leaderboardFilter: {
    timeRange: 'daily' | 'weekly' | 'monthly' | 'all_time';
    category: string | 'all';
  };
  
  // Player stats
  playerStats: {
    totalGames: number;
    totalWins: number;
    totalScore: number;
    bestScore: number;
    currentStreak: number;
    bestStreak: number;
    averageAccuracy: number;
    favoriteCategory: string;
    totalPlayTime: number; // in minutes
    level: number;
    xp: number;
    xpToNextLevel: number;
  };
  
  // Achievements
  achievements: Achievement[];
  unlockedAchievements: Achievement[];
  isLoadingAchievements: boolean;
  
  // Game history
  gameHistory: GameResult[];
  isLoadingHistory: boolean;
  historyError: string | null;
  
  // Power-ups
  availablePowerUps: PowerUp[];
  activePowerUps: {
    [powerUpId: string]: {
      activatedAt: Date;
      expiresAt: Date;
      remainingTime: number;
    };
  };
  
  // UI state
  selectedTab: 'lobby' | 'leaderboard' | 'history' | 'achievements';
  showCreateRoomModal: boolean;
  showJoinRoomModal: boolean;
  showSettingsModal: boolean;
  showPowerUpShop: boolean;
  
  // Room creation
  roomCreationForm: {
    name: string;
    maxPlayers: number;
    isPrivate: boolean;
    password: string;
    questionCount: number;
    timePerQuestion: number;
    difficulty: 'mixed' | 'easy' | 'medium' | 'hard';
    categories: string[];
    powerUpsEnabled: boolean;
    spectatorMode: boolean;
  };
  
  // Preferences
  preferences: {
    soundEnabled: boolean;
    musicEnabled: boolean;
    notificationsEnabled: boolean;
    autoJoinEnabled: boolean;
    preferredDifficulty: 'mixed' | 'easy' | 'medium' | 'hard';
    preferredCategories: string[];
    chatFilter: boolean;
  };
  
  // Demo mode
  demoMode: boolean;
  demoRooms: GameRoom[];
  demoPlayers: Player[];
}

const defaultRoomForm = {
  name: '',
  maxPlayers: 8,
  isPrivate: false,
  password: '',
  questionCount: 10,
  timePerQuestion: 30,
  difficulty: 'mixed' as const,
  categories: ['general', 'finance', 'investing'],
  powerUpsEnabled: true,
  spectatorMode: true,
};

const defaultPlayerStats = {
  totalGames: 0,
  totalWins: 0,
  totalScore: 0,
  bestScore: 0,
  currentStreak: 0,
  bestStreak: 0,
  averageAccuracy: 0,
  favoriteCategory: 'general',
  totalPlayTime: 0,
  level: 1,
  xp: 0,
  xpToNextLevel: 100,
};

const initialState: QuizArenaState = {
  availableRooms: [],
  currentRoom: null,
  isLoadingRooms: false,
  roomError: null,
  
  currentPlayer: null,
  gameState: 'lobby',
  selectedAnswer: null,
  hasAnswered: false,
  questionStartTime: null,
  
  isConnected: false,
  connectionError: null,
  lastPing: null,
  
  chatMessages: [],
  isChatOpen: false,
  
  leaderboard: [],
  isLoadingLeaderboard: false,
  leaderboardError: null,
  leaderboardFilter: {
    timeRange: 'weekly',
    category: 'all',
  },
  
  playerStats: defaultPlayerStats,
  
  achievements: [],
  unlockedAchievements: [],
  isLoadingAchievements: false,
  
  gameHistory: [],
  isLoadingHistory: false,
  historyError: null,
  
  availablePowerUps: [],
  activePowerUps: {},
  
  selectedTab: 'lobby',
  showCreateRoomModal: false,
  showJoinRoomModal: false,
  showSettingsModal: false,
  showPowerUpShop: false,
  
  roomCreationForm: defaultRoomForm,
  
  preferences: {
    soundEnabled: true,
    musicEnabled: true,
    notificationsEnabled: true,
    autoJoinEnabled: false,
    preferredDifficulty: 'mixed',
    preferredCategories: ['general', 'finance'],
    chatFilter: true,
  },
  
  demoMode: false,
  demoRooms: [],
  demoPlayers: [],
};

const quizArenaSlice = createSlice({
  name: 'quizArena',
  initialState,
  reducers: {
    // Room management
    setAvailableRooms: (state, action: PayloadAction<GameRoom[]>) => {
      state.availableRooms = action.payload;
      state.isLoadingRooms = false;
      state.roomError = null;
    },
    
    addRoom: (state, action: PayloadAction<GameRoom>) => {
      const existingIndex = state.availableRooms.findIndex(room => room.id === action.payload.id);
      if (existingIndex >= 0) {
        state.availableRooms[existingIndex] = action.payload;
      } else {
        state.availableRooms.push(action.payload);
      }
    },
    
    updateRoom: (state, action: PayloadAction<GameRoom>) => {
      const index = state.availableRooms.findIndex(room => room.id === action.payload.id);
      if (index >= 0) {
        state.availableRooms[index] = action.payload;
      }
      
      if (state.currentRoom && state.currentRoom.id === action.payload.id) {
        state.currentRoom = action.payload;
      }
    },
    
    removeRoom: (state, action: PayloadAction<string>) => {
      state.availableRooms = state.availableRooms.filter(room => room.id !== action.payload);
      if (state.currentRoom && state.currentRoom.id === action.payload) {
        state.currentRoom = null;
        state.gameState = 'lobby';
      }
    },
    
    setCurrentRoom: (state, action: PayloadAction<GameRoom | null>) => {
      state.currentRoom = action.payload;
      if (action.payload) {
        state.gameState = 'waiting';
      } else {
        state.gameState = 'lobby';
      }
    },
    
    setLoadingRooms: (state, action: PayloadAction<boolean>) => {
      state.isLoadingRooms = action.payload;
    },
    
    setRoomError: (state, action: PayloadAction<string | null>) => {
      state.roomError = action.payload;
      state.isLoadingRooms = false;
    },
    
    // Game state management
    setGameState: (state, action: PayloadAction<QuizArenaState['gameState']>) => {
      state.gameState = action.payload;
      
      // Reset question-specific state when leaving question state
      if (action.payload !== 'question') {
        state.selectedAnswer = null;
        state.hasAnswered = false;
        state.questionStartTime = null;
      }
    },
    
    setCurrentPlayer: (state, action: PayloadAction<Player | null>) => {
      state.currentPlayer = action.payload;
    },
    
    updatePlayer: (state, action: PayloadAction<Partial<Player>>) => {
      if (state.currentPlayer) {
        state.currentPlayer = { ...state.currentPlayer, ...action.payload };
      }
    },
    
    // Question handling
    setCurrentQuestion: (state, action: PayloadAction<Question>) => {
      if (state.currentRoom) {
        state.currentRoom.currentQuestion = action.payload;
        state.gameState = 'question';
        state.selectedAnswer = null;
        state.hasAnswered = false;
        state.questionStartTime = new Date();
      }
    },
    
    selectAnswer: (state, action: PayloadAction<number>) => {
      state.selectedAnswer = action.payload;
    },
    
    submitAnswer: (state) => {
      state.hasAnswered = true;
      if (state.currentPlayer) {
        state.currentPlayer.answeredAt = new Date();
      }
    },
    
    setQuestionNumber: (state, action: PayloadAction<number>) => {
      if (state.currentRoom) {
        state.currentRoom.questionNumber = action.payload;
      }
    },
    
    setTimeRemaining: (state, action: PayloadAction<number>) => {
      if (state.currentRoom) {
        state.currentRoom.timeRemaining = action.payload;
      }
    },
    
    // Connection management
    setConnected: (state, action: PayloadAction<boolean>) => {
      state.isConnected = action.payload;
      if (action.payload) {
        state.connectionError = null;
        state.lastPing = new Date();
      }
    },
    
    setConnectionError: (state, action: PayloadAction<string | null>) => {
      state.connectionError = action.payload;
      if (action.payload) {
        state.isConnected = false;
      }
    },
    
    updatePing: (state) => {
      state.lastPing = new Date();
    },
    
    // Chat management
    addChatMessage: (state, action: PayloadAction<QuizArenaState['chatMessages'][0]>) => {
      state.chatMessages.push(action.payload);
      // Keep only last 100 messages
      if (state.chatMessages.length > 100) {
        state.chatMessages = state.chatMessages.slice(-100);
      }
    },
    
    clearChat: (state) => {
      state.chatMessages = [];
    },
    
    setChatOpen: (state, action: PayloadAction<boolean>) => {
      state.isChatOpen = action.payload;
    },
    
    // Leaderboard management
    setLeaderboard: (state, action: PayloadAction<LeaderboardEntry[]>) => {
      state.leaderboard = action.payload;
      state.isLoadingLeaderboard = false;
      state.leaderboardError = null;
    },
    
    setLoadingLeaderboard: (state, action: PayloadAction<boolean>) => {
      state.isLoadingLeaderboard = action.payload;
    },
    
    setLeaderboardError: (state, action: PayloadAction<string | null>) => {
      state.leaderboardError = action.payload;
      state.isLoadingLeaderboard = false;
    },
    
    updateLeaderboardFilter: (state, action: PayloadAction<Partial<QuizArenaState['leaderboardFilter']>>) => {
      state.leaderboardFilter = { ...state.leaderboardFilter, ...action.payload };
    },
    
    // Player stats
    updatePlayerStats: (state, action: PayloadAction<Partial<QuizArenaState['playerStats']>>) => {
      state.playerStats = { ...state.playerStats, ...action.payload };
    },
    
    incrementGamesPlayed: (state) => {
      state.playerStats.totalGames += 1;
    },
    
    incrementWins: (state) => {
      state.playerStats.totalWins += 1;
    },
    
    addScore: (state, action: PayloadAction<number>) => {
      state.playerStats.totalScore += action.payload;
      if (action.payload > state.playerStats.bestScore) {
        state.playerStats.bestScore = action.payload;
      }
    },
    
    updateStreak: (state, action: PayloadAction<number>) => {
      state.playerStats.currentStreak = action.payload;
      if (action.payload > state.playerStats.bestStreak) {
        state.playerStats.bestStreak = action.payload;
      }
    },
    
    addXP: (state, action: PayloadAction<number>) => {
      state.playerStats.xp += action.payload;
      
      // Level up logic
      while (state.playerStats.xp >= state.playerStats.xpToNextLevel) {
        state.playerStats.xp -= state.playerStats.xpToNextLevel;
        state.playerStats.level += 1;
        state.playerStats.xpToNextLevel = state.playerStats.level * 100; // Scaling XP requirement
      }
    },
    
    // Achievements
    setAchievements: (state, action: PayloadAction<Achievement[]>) => {
      state.achievements = action.payload;
      state.isLoadingAchievements = false;
    },
    
    unlockAchievement: (state, action: PayloadAction<Achievement>) => {
      const achievement = { ...action.payload, unlockedAt: new Date() };
      state.unlockedAchievements.push(achievement);
      
      // Update the achievement in the main list
      const index = state.achievements.findIndex(a => a.id === achievement.id);
      if (index >= 0) {
        state.achievements[index] = achievement;
      }
    },
    
    setLoadingAchievements: (state, action: PayloadAction<boolean>) => {
      state.isLoadingAchievements = action.payload;
    },
    
    // Game history
    setGameHistory: (state, action: PayloadAction<GameResult[]>) => {
      state.gameHistory = action.payload;
      state.isLoadingHistory = false;
      state.historyError = null;
    },
    
    addGameResult: (state, action: PayloadAction<GameResult>) => {
      state.gameHistory.unshift(action.payload);
      // Keep only last 50 games
      if (state.gameHistory.length > 50) {
        state.gameHistory = state.gameHistory.slice(0, 50);
      }
    },
    
    setLoadingHistory: (state, action: PayloadAction<boolean>) => {
      state.isLoadingHistory = action.payload;
    },
    
    setHistoryError: (state, action: PayloadAction<string | null>) => {
      state.historyError = action.payload;
      state.isLoadingHistory = false;
    },
    
    // Power-ups
    setAvailablePowerUps: (state, action: PayloadAction<PowerUp[]>) => {
      state.availablePowerUps = action.payload;
    },
    
    activatePowerUp: (state, action: PayloadAction<{ powerUpId: string; duration: number }>) => {
      const now = new Date();
      state.activePowerUps[action.payload.powerUpId] = {
        activatedAt: now,
        expiresAt: new Date(now.getTime() + action.payload.duration * 1000),
        remainingTime: action.payload.duration,
      };
    },
    
    deactivatePowerUp: (state, action: PayloadAction<string>) => {
      delete state.activePowerUps[action.payload];
    },
    
    updatePowerUpTimer: (state, action: PayloadAction<{ powerUpId: string; remainingTime: number }>) => {
      const powerUp = state.activePowerUps[action.payload.powerUpId];
      if (powerUp) {
        powerUp.remainingTime = action.payload.remainingTime;
        if (action.payload.remainingTime <= 0) {
          delete state.activePowerUps[action.payload.powerUpId];
        }
      }
    },
    
    // UI state
    setSelectedTab: (state, action: PayloadAction<QuizArenaState['selectedTab']>) => {
      state.selectedTab = action.payload;
    },
    
    setShowCreateRoomModal: (state, action: PayloadAction<boolean>) => {
      state.showCreateRoomModal = action.payload;
      if (action.payload) {
        state.roomCreationForm = defaultRoomForm;
      }
    },
    
    setShowJoinRoomModal: (state, action: PayloadAction<boolean>) => {
      state.showJoinRoomModal = action.payload;
    },
    
    setShowSettingsModal: (state, action: PayloadAction<boolean>) => {
      state.showSettingsModal = action.payload;
    },
    
    setShowPowerUpShop: (state, action: PayloadAction<boolean>) => {
      state.showPowerUpShop = action.payload;
    },
    
    // Room creation form
    updateRoomCreationForm: (state, action: PayloadAction<Partial<QuizArenaState['roomCreationForm']>>) => {
      state.roomCreationForm = { ...state.roomCreationForm, ...action.payload };
    },
    
    resetRoomCreationForm: (state) => {
      state.roomCreationForm = defaultRoomForm;
    },
    
    // Preferences
    updatePreferences: (state, action: PayloadAction<Partial<QuizArenaState['preferences']>>) => {
      state.preferences = { ...state.preferences, ...action.payload };
    },
    
    // Demo mode
    setDemoMode: (state, action: PayloadAction<boolean>) => {
      state.demoMode = action.payload;
    },
    
    setDemoRooms: (state, action: PayloadAction<GameRoom[]>) => {
      state.demoRooms = action.payload;
    },
    
    setDemoPlayers: (state, action: PayloadAction<Player[]>) => {
      state.demoPlayers = action.payload;
    },
    
    // Cleanup actions
    leaveRoom: (state) => {
      state.currentRoom = null;
      state.currentPlayer = null;
      state.gameState = 'lobby';
      state.selectedAnswer = null;
      state.hasAnswered = false;
      state.questionStartTime = null;
      state.chatMessages = [];
      state.activePowerUps = {};
    },
    
    resetGameState: (state) => {
      state.selectedAnswer = null;
      state.hasAnswered = false;
      state.questionStartTime = null;
      state.gameState = 'lobby';
    },
    
    // Reset entire state
    resetQuizArenaState: () => initialState,

    // WebSocket-specific actions
    initializeWebSocket: (state) => {
      state.isConnected = false;
      state.connectionError = null;
    },

    webSocketConnected: (state) => {
      state.isConnected = true;
      state.connectionError = null;
      state.lastPing = new Date();
    },

    webSocketDisconnected: (state) => {
      state.isConnected = false;
    },

    webSocketError: (state, action: PayloadAction<string>) => {
      state.connectionError = action.payload;
      state.isConnected = false;
    },

    webSocketRoomCreated: (state, action: PayloadAction<{ roomCode: string; room: GameRoom }>) => {
      state.currentRoom = action.payload.room;
      state.gameState = 'waiting';
      state.roomError = null;
    },

    webSocketRoomJoined: (state, action: PayloadAction<GameRoom>) => {
      state.currentRoom = action.payload;
      state.gameState = 'waiting';
      state.roomError = null;
    },

    webSocketPlayerJoined: (state, action: PayloadAction<{ playerName: string; room: GameRoom }>) => {
      if (state.currentRoom) {
        state.currentRoom = action.payload.room;
      }
      
      // Add chat message
      state.chatMessages.push({
        id: Date.now().toString(),
        playerId: 'system',
        username: 'System',
        message: `${action.payload.playerName} joined the room`,
        timestamp: new Date(),
        type: 'system'
      });
    },

    webSocketPlayerLeft: (state, action: PayloadAction<{ playerName: string }>) => {
      // Add chat message
      state.chatMessages.push({
        id: Date.now().toString(),
        playerId: 'system',
        username: 'System',
        message: `${action.payload.playerName} left the room`,
        timestamp: new Date(),
        type: 'system'
      });
    },

    webSocketGameStarted: (state, action: PayloadAction<{ question: Question }>) => {
      if (state.currentRoom) {
        state.currentRoom.currentQuestion = action.payload.question;
        state.currentRoom.status = 'in_progress';
      }
      state.gameState = 'question';
      state.selectedAnswer = null;
      state.hasAnswered = false;
      state.questionStartTime = new Date();
    },

    webSocketAnswerResult: (state, action: PayloadAction<{ correct: boolean; score: number }>) => {
      if (state.currentPlayer) {
        state.currentPlayer.score += action.payload.score;
      }
      state.gameState = 'answer_reveal';
    },

    webSocketNextQuestion: (state, action: PayloadAction<{ question: Question }>) => {
      if (state.currentRoom) {
        state.currentRoom.currentQuestion = action.payload.question;
        state.currentRoom.questionNumber += 1;
      }
      state.gameState = 'question';
      state.selectedAnswer = null;
      state.hasAnswered = false;
      state.questionStartTime = new Date();
    },

    webSocketGameFinished: (state, action: PayloadAction<{ leaderboard: any[] }>) => {
      if (state.currentRoom) {
        state.currentRoom.status = 'finished';
      }
      state.gameState = 'final_results';
    },

    webSocketLeaderboardUpdated: (state, action: PayloadAction<{ leaderboard: any[] }>) => {
      if (state.currentRoom) {
        // Update player scores based on leaderboard
        action.payload.leaderboard.forEach((leaderPlayer, index) => {
          const roomPlayer = state.currentRoom!.players.find(p => p.username === leaderPlayer.name);
          if (roomPlayer) {
            roomPlayer.score = leaderPlayer.score;
            roomPlayer.rank = index + 1;
          }
        });
      }
    },

    webSocketRoomLeft: (state) => {
      state.currentRoom = null;
      state.currentPlayer = null;
      state.gameState = 'lobby';
      state.selectedAnswer = null;
      state.hasAnswered = false;
      state.questionStartTime = null;
      state.chatMessages = [];
    },
  },
});

export const {
  setAvailableRooms,
  addRoom,
  updateRoom,
  removeRoom,
  setCurrentRoom,
  setLoadingRooms,
  setRoomError,
  setGameState,
  setCurrentPlayer,
  updatePlayer,
  setCurrentQuestion,
  selectAnswer,
  submitAnswer,
  setQuestionNumber,
  setTimeRemaining,
  setConnected,
  setConnectionError,
  updatePing,
  addChatMessage,
  clearChat,
  setChatOpen,
  setLeaderboard,
  setLoadingLeaderboard,
  setLeaderboardError,
  updateLeaderboardFilter,
  updatePlayerStats,
  incrementGamesPlayed,
  incrementWins,
  addScore,
  updateStreak,
  addXP,
  setAchievements,
  unlockAchievement,
  setLoadingAchievements,
  setGameHistory,
  addGameResult,
  setLoadingHistory,
  setHistoryError,
  setAvailablePowerUps,
  activatePowerUp,
  deactivatePowerUp,
  updatePowerUpTimer,
  setSelectedTab,
  setShowCreateRoomModal,
  setShowJoinRoomModal,
  setShowSettingsModal,
  setShowPowerUpShop,
  updateRoomCreationForm,
  resetRoomCreationForm,
  updatePreferences,
  setDemoMode,
  setDemoRooms,
  setDemoPlayers,
  leaveRoom,
  resetGameState,
  resetQuizArenaState,
  // WebSocket actions
  initializeWebSocket,
  webSocketConnected,
  webSocketDisconnected,
  webSocketError,
  webSocketRoomCreated,
  webSocketRoomJoined,
  webSocketPlayerJoined,
  webSocketPlayerLeft,
  webSocketGameStarted,
  webSocketAnswerResult,
  webSocketNextQuestion,
  webSocketGameFinished,
  webSocketLeaderboardUpdated,
  webSocketRoomLeft,
} = quizArenaSlice.actions;

export default quizArenaSlice.reducer;