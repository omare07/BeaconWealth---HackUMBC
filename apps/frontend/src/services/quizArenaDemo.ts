import { store } from '../store';
import {
  setCurrentRoom,
  setGameState,
  setCurrentPlayer,
  setCurrentQuestion,
  selectAnswer,
  submitAnswer,
  addChatMessage,
  GameRoom,
  Player,
  Question
} from '../store/slices/quizArenaSlice';

// Financial-themed bot names
const FINANCIAL_BOT_NAMES = [
  'WealthWizard', 'InvestorBot', 'FinanceGuru', 'MarketMaster',
  'StockSage', 'CryptoKnight', 'BondBuddy', 'DividendDuke',
  'PortfolioProf', 'RiskRanger', 'BullBear', 'TradingTitan',
  'AssetAce', 'FundFinder', 'YieldYoda', 'EquityExpert',
  'DebtDetective', 'CashCowboy', 'ProfitPirate', 'MoneyMaven'
];

// Mock financial quiz questions
const DEMO_QUESTIONS: Question[] = [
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
  },
  {
    id: '6',
    text: 'What is compound interest?',
    options: [
      'Interest earned only on the principal amount',
      'Interest earned on both principal and previously earned interest',
      'A type of bank account',
      'A government bond'
    ],
    correctAnswer: 1,
    explanation: 'Compound interest is interest calculated on the initial principal and also on the accumulated interest from previous periods.',
    category: 'Investing Basics',
    difficulty: 'easy',
    timeLimit: 30,
    points: 100
  },
  {
    id: '7',
    text: 'What does diversification mean in investing?',
    options: [
      'Putting all money in one stock',
      'Spreading investments across different assets to reduce risk',
      'Only investing in bonds',
      'Avoiding all investments'
    ],
    correctAnswer: 1,
    explanation: 'Diversification is a risk management strategy that mixes a wide variety of investments within a portfolio.',
    category: 'Risk Management',
    difficulty: 'easy',
    timeLimit: 30,
    points: 100
  },
  {
    id: '8',
    text: 'What is the main purpose of an ETF?',
    options: [
      'To provide insurance coverage',
      'To track the performance of an index or basket of assets',
      'To guarantee investment returns',
      'To replace traditional banking'
    ],
    correctAnswer: 1,
    explanation: 'An ETF (Exchange-Traded Fund) is designed to track the performance of a specific index, commodity, bonds, or basket of assets.',
    category: 'Investment Products',
    difficulty: 'medium',
    timeLimit: 30,
    points: 150
  },
  {
    id: '9',
    text: 'What is inflation?',
    options: [
      'The decrease in prices over time',
      'The increase in prices over time',
      'A type of investment',
      'A banking fee'
    ],
    correctAnswer: 1,
    explanation: 'Inflation is the rate at which the general level of prices for goods and services rises, eroding purchasing power.',
    category: 'Economic Concepts',
    difficulty: 'easy',
    timeLimit: 30,
    points: 100
  },
  {
    id: '10',
    text: 'What is the purpose of a stop-loss order?',
    options: [
      'To automatically buy more shares',
      'To limit potential losses on an investment',
      'To increase dividend payments',
      'To avoid paying taxes'
    ],
    correctAnswer: 1,
    explanation: 'A stop-loss order is designed to limit an investor\'s loss on a security position by automatically selling when the price falls to a certain level.',
    category: 'Trading Strategies',
    difficulty: 'hard',
    timeLimit: 30,
    points: 200
  }
];

export class QuizArenaDemoService {
  private currentRoom: GameRoom | null = null;
  private currentQuestionIndex = 0;
  private gameTimer: NodeJS.Timeout | null = null;
  private questionTimer: NodeJS.Timeout | null = null;
  private botAnswerTimers: NodeJS.Timeout[] = [];

  // Create a demo room with bot players
  createDemoRoom(playerName: string): Promise<{ roomCode: string }> {
    return new Promise((resolve) => {
      const roomCode = this.generateRoomCode();
      
      // Create human player
      const humanPlayer: Player = {
        id: 'human_player',
        username: playerName,
        avatar: '👤',
        score: 0,
        isReady: true,
        isConnected: true,
        streak: 0,
        powerUps: [],
        rank: 1
      };

      // Create bot players
      const botPlayers: Player[] = this.generateBotPlayers(3);

      // Create demo room
      this.currentRoom = {
        id: roomCode,
        name: `Demo Quiz Room`,
        hostId: humanPlayer.id,
        players: [humanPlayer, ...botPlayers],
        maxPlayers: 4,
        isPrivate: false,
        status: 'waiting',
        settings: {
          questionCount: 5, // Shorter demo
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

      // Set current player and room in store
      store.dispatch(setCurrentPlayer(humanPlayer));
      store.dispatch(setCurrentRoom(this.currentRoom));
      store.dispatch(setGameState('waiting'));

      // Add welcome message
      store.dispatch(addChatMessage({
        id: Date.now().toString(),
        playerId: 'system',
        username: 'Demo System',
        message: `Welcome to the Quiz Arena Demo! You're playing with AI bots.`,
        timestamp: new Date(),
        type: 'system'
      }));

      resolve({ roomCode });
    });
  }

  // Start the demo game
  startDemoGame(): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        if (!this.currentRoom) {
          throw new Error('No room available');
        }

        // Create a new room object instead of mutating the existing one
        const updatedRoom = {
          ...this.currentRoom,
          status: 'in_progress' as const,
          startedAt: new Date()
        };
        
        // Update the local reference
        this.currentRoom = updatedRoom;
        this.currentQuestionIndex = 0;

        // Update room in store
        store.dispatch(setCurrentRoom(updatedRoom));

        // Start with first question
        this.showNextQuestion();

        store.dispatch(addChatMessage({
          id: Date.now().toString(),
          playerId: 'system',
          username: 'Demo System',
          message: `Game started! Answer as quickly as possible for bonus points.`,
          timestamp: new Date(),
          type: 'system'
        }));

        resolve();
      } catch (error) {
        console.error('Error starting demo game:', error);
        reject(error);
      }
    });
  }

  // Submit answer for human player
  submitDemoAnswer(answerIndex: number): Promise<{ correct: boolean; score: number }> {
    return new Promise((resolve) => {
      if (!this.currentRoom?.currentQuestion) {
        throw new Error('No current question');
      }

      const question = this.currentRoom.currentQuestion;
      const isCorrect = answerIndex === question.correctAnswer;
      const humanPlayerIndex = this.currentRoom.players.findIndex(p => p.id === 'human_player');
      
      if (humanPlayerIndex === -1) {
        throw new Error('Human player not found');
      }

      const humanPlayer = this.currentRoom.players[humanPlayerIndex];

      // Calculate score (base points + time bonus)
      let score = 0;
      let updatedHumanPlayer;
      
      if (isCorrect) {
        const basePoints = question.points;
        const timeBonus = Math.max(0, (30 - (30 - this.currentRoom.timeRemaining)) * 2);
        score = basePoints + timeBonus;
        updatedHumanPlayer = {
          ...humanPlayer,
          score: humanPlayer.score + score,
          streak: humanPlayer.streak + 1
        };
      } else {
        updatedHumanPlayer = {
          ...humanPlayer,
          streak: 0
        };
      }

      // Update players array with new human player
      const updatedPlayers = [...this.currentRoom.players];
      updatedPlayers[humanPlayerIndex] = updatedHumanPlayer;
      
      // Update room with new players array
      this.currentRoom = {
        ...this.currentRoom,
        players: updatedPlayers
      };

      // Update player rank
      this.updatePlayerRanks();

      // Mark as answered
      store.dispatch(submitAnswer());

      // Clear question timer
      if (this.questionTimer) {
        clearTimeout(this.questionTimer);
        this.questionTimer = null;
      }

      // Clear bot timers
      this.clearBotTimers();

      // Show results briefly, then next question
      setTimeout(() => {
        if (this.currentQuestionIndex >= this.currentRoom!.settings.questionCount - 1) {
          this.finishGame();
        } else {
          this.currentQuestionIndex++;
          this.showNextQuestion();
        }
      }, 3000);

      resolve({ correct: isCorrect, score });
    });
  }

  // Leave demo room
  leaveDemoRoom(): void {
    this.cleanup();
    store.dispatch(setCurrentRoom(null));
    store.dispatch(setCurrentPlayer(null));
    store.dispatch(setGameState('lobby'));
  }

  private generateRoomCode(): string {
    return 'DEMO' + Math.random().toString(36).substring(2, 6).toUpperCase();
  }

  private generateBotPlayers(count: number): Player[] {
    const shuffledNames = [...FINANCIAL_BOT_NAMES].sort(() => Math.random() - 0.5);
    const botPlayers: Player[] = [];

    for (let i = 0; i < count; i++) {
      botPlayers.push({
        id: `bot_${i}`,
        username: shuffledNames[i],
        avatar: '🤖',
        score: 0,
        isReady: true,
        isConnected: true,
        streak: 0,
        powerUps: [],
        rank: i + 2 // Human player is rank 1
      });
    }

    return botPlayers;
  }

  private showNextQuestion(): void {
    if (!this.currentRoom) return;

    const question = DEMO_QUESTIONS[this.currentQuestionIndex];
    if (!question) return;

    // Create updated room instead of mutating
    const updatedRoom = {
      ...this.currentRoom,
      currentQuestion: question,
      questionNumber: this.currentQuestionIndex + 1,
      timeRemaining: 30
    };
    
    // Update local reference
    this.currentRoom = updatedRoom;

    // Update store with room and question
    store.dispatch(setCurrentRoom(updatedRoom));
    store.dispatch(setCurrentQuestion(question));
    store.dispatch(setGameState('question'));

    // Start question timer
    this.startQuestionTimer();

    // Schedule bot answers
    this.scheduleBotAnswers();
  }

  private startQuestionTimer(): void {
    if (!this.currentRoom) return;

    let timeLeft = 30;
    this.questionTimer = setInterval(() => {
      timeLeft--;
      if (this.currentRoom) {
        // Create updated room instead of mutating
        const updatedRoom = {
          ...this.currentRoom,
          timeRemaining: timeLeft
        };
        this.currentRoom = updatedRoom;
        // Update store with new time
        store.dispatch(setCurrentRoom(updatedRoom));
      }

      if (timeLeft <= 0) {
        // Clear timer
        if (this.questionTimer) {
          clearInterval(this.questionTimer);
          this.questionTimer = null;
        }
        
        // Time's up - auto submit if not answered
        const state = store.getState().quizArena;
        if (!state.hasAnswered) {
          this.submitDemoAnswer(-1); // No answer selected
        }
      }
    }, 1000);
  }

  private scheduleBotAnswers(): void {
    if (!this.currentRoom?.currentQuestion) return;

    const botPlayers = this.currentRoom.players.filter(p => p.id.startsWith('bot_'));
    
    botPlayers.forEach((bot, index) => {
      // Bots answer only after human player answers or time runs out
      // This prevents bots from immediately ending the question
      const answerTime = 25000 + Math.random() * 4000; // 25-29 seconds
      
      const timer = setTimeout(() => {
        // Only simulate bot answer if question is still active and human hasn't answered
        const currentState = store.getState().quizArena;
        if (currentState.gameState === 'question' && !currentState.hasAnswered) {
          this.simulateBotAnswer(bot);
        }
      }, answerTime);

      this.botAnswerTimers.push(timer);
    });
  }

  private simulateBotAnswer(bot: Player): void {
    if (!this.currentRoom?.currentQuestion) return;

    // Check if human player has already answered - if so, don't let bots answer
    const currentState = store.getState().quizArena;
    if (currentState.hasAnswered) return;

    const question = this.currentRoom.currentQuestion;
    
    // Bot accuracy based on difficulty
    let accuracy = 0.7; // Default 70% accuracy
    if (question.difficulty === 'easy') accuracy = 0.8;
    else if (question.difficulty === 'medium') accuracy = 0.6;
    else if (question.difficulty === 'hard') accuracy = 0.4;

    const isCorrect = Math.random() < accuracy;
    let selectedAnswer: number;

    if (isCorrect) {
      selectedAnswer = question.correctAnswer;
    } else {
      // Select random wrong answer
      const wrongAnswers = question.options
        .map((_, index) => index)
        .filter(index => index !== question.correctAnswer);
      selectedAnswer = wrongAnswers[Math.floor(Math.random() * wrongAnswers.length)];
    }

    // Calculate bot score and create updated bot
    let updatedBot;
    if (isCorrect) {
      const basePoints = question.points;
      const timeBonus = Math.max(0, Math.random() * 50); // Random time bonus
      const score = basePoints + timeBonus;
      updatedBot = {
        ...bot,
        score: bot.score + score,
        streak: bot.streak + 1
      };
    } else {
      updatedBot = {
        ...bot,
        streak: 0
      };
    }

    // Update the bot in the players array
    const botIndex = this.currentRoom.players.findIndex(p => p.id === bot.id);
    if (botIndex !== -1) {
      const updatedPlayers = [...this.currentRoom.players];
      updatedPlayers[botIndex] = updatedBot;
      
      this.currentRoom = {
        ...this.currentRoom,
        players: updatedPlayers
      };
    }

    // Update ranks
    this.updatePlayerRanks();

    // Add chat message (but don't auto-advance to next question)
    store.dispatch(addChatMessage({
      id: Date.now().toString(),
      playerId: bot.id,
      username: bot.username,
      message: isCorrect ? '✅ Got it right!' : '❌ Missed that one',
      timestamp: new Date(),
      type: 'chat'
    }));
  }

  private updatePlayerRanks(): void {
    if (!this.currentRoom) return;

    // Sort players by score and create new player objects with updated ranks
    const sortedPlayers = [...this.currentRoom.players]
      .sort((a, b) => b.score - a.score)
      .map((player, index) => ({
        ...player,
        rank: index + 1
      }));

    // Update the room with new players array
    this.currentRoom = {
      ...this.currentRoom,
      players: sortedPlayers
    };

    // Update room in store
    store.dispatch(setCurrentRoom({ ...this.currentRoom }));
  }

  private finishGame(): void {
    if (!this.currentRoom) return;

    // Create updated room instead of mutating
    const updatedRoom = {
      ...this.currentRoom,
      status: 'finished' as const,
      finishedAt: new Date()
    };
    this.currentRoom = updatedRoom;

    // Final rank update
    this.updatePlayerRanks();

    // Show final results
    store.dispatch(setGameState('final_results'));

    // Add final message
    const humanPlayer = this.currentRoom.players.find(p => p.id === 'human_player');
    const rank = humanPlayer?.rank || 1;
    const rankText = rank === 1 ? '🏆 Congratulations! You won!' :
                    rank === 2 ? '🥈 Great job! Second place!' :
                    rank === 3 ? '🥉 Nice work! Third place!' :
                    '👏 Good effort!';

    store.dispatch(addChatMessage({
      id: Date.now().toString(),
      playerId: 'system',
      username: 'Demo System',
      message: `Game finished! ${rankText}`,
      timestamp: new Date(),
      type: 'system'
    }));

    this.cleanup();
  }

  private clearBotTimers(): void {
    this.botAnswerTimers.forEach(timer => clearTimeout(timer));
    this.botAnswerTimers = [];
  }

  private cleanup(): void {
    if (this.gameTimer) {
      clearTimeout(this.gameTimer);
      this.gameTimer = null;
    }
    
    if (this.questionTimer) {
      clearInterval(this.questionTimer);
      this.questionTimer = null;
    }

    this.clearBotTimers();
  }

  // Getters
  get isInDemoMode(): boolean {
    return this.currentRoom !== null;
  }

  get currentRoomCode(): string | null {
    return this.currentRoom?.id || null;
  }
}

// Export singleton instance
export const quizArenaDemoService = new QuizArenaDemoService();