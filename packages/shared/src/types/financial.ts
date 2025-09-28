// Stock and Market Data Types
export interface StockData {
  symbol: string;
  companyName: string;
  sector: string;
  industry: string;
  marketCap: number;
  currentPrice: number;
  priceChange: number;
  priceChangePercent: number;
  volume: number;
  avgVolume: number;
  peRatio?: number;
  eps?: number;
  dividendYield?: number;
  week52High: number;
  week52Low: number;
  lastUpdated: string;
}

export interface StockQuote {
  symbol: string;
  price: number;
  change: number;
  changePercent: number;
  volume: number;
  timestamp: string;
}

// Watchlist Types
export interface Watchlist {
  id: string;
  userId: string;
  name: string;
  description?: string;
  isDefault: boolean;
  isPublic: boolean;
  items: WatchlistItem[];
  createdAt: string;
  updatedAt: string;
}

export interface WatchlistItem {
  id: string;
  watchlistId: string;
  symbol: string;
  addedPrice?: number;
  notes?: string;
  alerts: PriceAlert[];
  position: number;
  createdAt: string;
}

export interface PriceAlert {
  type: 'above' | 'below';
  price: number;
  enabled: boolean;
}

// Retirement Planning Types
export interface RetirementScenario {
  id: string;
  userId: string;
  name: string;
  description?: string;
  isDefault: boolean;
  
  // Personal Information
  currentAge: number;
  retirementAge: number;
  lifeExpectancy: number;
  currentSalary?: number;
  
  // Financial Inputs
  currentSavings: number;
  monthlyContribution: number;
  employerMatchPercent: number;
  employerMatchLimit: number;
  
  // Assumptions
  annualReturnRate: number;
  inflationRate: number;
  salaryGrowthRate: number;
  
  // Additional Parameters
  socialSecurityBenefit: number;
  otherIncome: number;
  healthcareCosts: number;
  
  // Results
  calculationResults?: RetirementCalculationResults;
  lastCalculated?: string;
  createdAt: string;
  updatedAt: string;
}

export interface RetirementCalculationResults {
  totalSavingsAtRetirement: number;
  monthlyIncomeInRetirement: number;
  yearsOfSavings: number;
  shortfall: number;
  recommendedMonthlyContribution: number;
  yearByYearProjection: YearlyProjection[];
  summary: {
    onTrack: boolean;
    confidenceLevel: number;
    recommendations: string[];
  };
}

export interface YearlyProjection {
  year: number;
  age: number;
  beginningBalance: number;
  contributions: number;
  employerMatch: number;
  investment_return: number;
  endingBalance: number;
  inflationAdjustedValue: number;
}

// Portfolio Lab Types
export interface PortfolioProject {
  id: string;
  userId: string;
  name: string;
  description?: string;
  language: 'javascript' | 'python' | 'typescript';
  templateId?: string;
  isPublic: boolean;
  isTemplate: boolean;
  mainFileName: string;
  files: Record<string, string>;
  lastExecuted?: string;
  executionCount: number;
  tags: string[];
  category?: string;
  difficultyLevel?: 'beginner' | 'intermediate' | 'advanced';
  createdAt: string;
  updatedAt: string;
}

export interface CodeExecution {
  id: string;
  projectId: string;
  userId: string;
  codeSnapshot: Record<string, string>;
  executionTimeMs?: number;
  memoryUsageMb?: number;
  output?: string;
  errorMessage?: string;
  status: 'success' | 'error' | 'timeout' | 'memory_limit';
  createdAt: string;
}

// Quiz Arena Types
export interface QuizRoom {
  id: string;
  createdBy: string;
  name: string;
  description?: string;
  maxPlayers: number;
  questionsPerGame: number;
  timePerQuestion: number;
  difficultyLevel?: 'easy' | 'medium' | 'hard' | 'mixed';
  categories: string[];
  status: 'waiting' | 'in_progress' | 'finished' | 'cancelled';
  currentPlayers: number;
  gameStartedAt?: string;
  gameEndedAt?: string;
  isPrivate: boolean;
  allowSpectators: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface QuizQuestion {
  id: string;
  questionText: string;
  questionType: 'multiple_choice' | 'true_false' | 'fill_blank';
  options: string[];
  correctAnswer: string;
  explanation?: string;
  category: string;
  subcategory?: string;
  difficultyLevel: 'easy' | 'medium' | 'hard';
  tags: string[];
  timesUsed: number;
  timesCorrect: number;
  averageResponseTime: number;
  isVerified: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface GameSession {
  id: string;
  roomId: string;
  questions: QuizQuestion[];
  questionOrder: string[];
  currentQuestionIndex: number;
  status: 'starting' | 'in_progress' | 'finished' | 'cancelled';
  startedAt: string;
  endedAt?: string;
  finalScores?: Record<string, number>;
  winnerId?: string;
  createdAt: string;
}

export interface PlayerAnswer {
  id: string;
  gameSessionId: string;
  userId: string;
  questionId: string;
  answerGiven?: string;
  isCorrect: boolean;
  responseTimeMs: number;
  pointsEarned: number;
  questionStartedAt: string;
  answeredAt: string;
}

// Financial Calculation Utilities Types
export interface CompoundInterestParams {
  principal: number;
  rate: number;
  time: number;
  compoundingFrequency: number;
}

export interface AnnuityParams {
  payment: number;
  rate: number;
  periods: number;
  type: 'ordinary' | 'due';
}

export interface LoanParams {
  principal: number;
  rate: number;
  term: number;
}

export interface RiskAssessment {
  riskScore: number;
  riskLevel: 'low' | 'moderate' | 'high';
  volatility: number;
  sharpeRatio?: number;
  maxDrawdown?: number;
  recommendations: string[];
}