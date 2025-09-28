# BeaconWealth - Backend Architecture & API Design

## Service Architecture Overview

### Modular Monolith Pattern
```
Backend Application
├── Core Services (Shared)
│   ├── Authentication Service
│   ├── Authorization Service
│   ├── Logging Service
│   ├── Cache Service
│   ├── Email Service
│   └── File Storage Service
├── Module Services (Feature-specific)
│   ├── Tutor Service
│   ├── Explorer Service
│   ├── Simulator Service
│   ├── Portfolio Lab Service
│   └── Quiz Arena Service
├── External Integrations
│   ├── OpenAI API Client
│   ├── Yahoo Finance API Client
│   ├── Market Data WebSocket Client
│   └── Notification Service Client
└── Infrastructure Services
    ├── Database Connection Pool
    ├── Redis Connection Manager
    ├── WebSocket Server
    └── Health Check Service
```

## API Design Principles

### RESTful API Standards
- **Resource-based URLs**: `/api/v1/users/{id}/portfolios`
- **HTTP Methods**: GET, POST, PUT, PATCH, DELETE
- **Status Codes**: Consistent HTTP status code usage
- **Content Negotiation**: JSON primary, support for CSV exports
- **Versioning**: URL-based versioning (`/api/v1/`)

### API Response Format
```typescript
// Success Response
interface ApiResponse<T> {
  success: true;
  data: T;
  meta?: {
    pagination?: PaginationMeta;
    timestamp: string;
    requestId: string;
  };
}

// Error Response
interface ApiErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    details?: any;
    timestamp: string;
    requestId: string;
  };
}

// Pagination Meta
interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}
```

## API Endpoint Structure

### Authentication & User Management (`/api/v1/auth`)
```
POST   /api/v1/auth/register          # User registration
POST   /api/v1/auth/login             # User login
POST   /api/v1/auth/logout            # User logout
POST   /api/v1/auth/refresh           # Refresh access token
POST   /api/v1/auth/forgot-password   # Password reset request
POST   /api/v1/auth/reset-password    # Password reset confirmation
GET    /api/v1/auth/verify-email      # Email verification
POST   /api/v1/auth/resend-verification # Resend verification email

GET    /api/v1/users/profile          # Get user profile
PUT    /api/v1/users/profile          # Update user profile
POST   /api/v1/users/change-password  # Change password
DELETE /api/v1/users/account          # Delete account
GET    /api/v1/users/preferences      # Get user preferences
PUT    /api/v1/users/preferences      # Update user preferences
```

### AI Tutor Module (`/api/v1/tutor`)
```
POST   /api/v1/tutor/chat             # Send message to AI tutor
GET    /api/v1/tutor/conversations    # Get conversation history
GET    /api/v1/tutor/conversations/:id # Get specific conversation
DELETE /api/v1/tutor/conversations/:id # Delete conversation
POST   /api/v1/tutor/conversations/:id/clear # Clear conversation
GET    /api/v1/tutor/suggestions      # Get conversation starters
POST   /api/v1/tutor/feedback         # Submit feedback on AI response
GET    /api/v1/tutor/topics           # Get available topics
```

### Stock Explorer Module (`/api/v1/explorer`)
```
GET    /api/v1/explorer/search        # Search stocks
GET    /api/v1/explorer/stocks/:symbol # Get stock details
GET    /api/v1/explorer/stocks/:symbol/chart # Get stock chart data
GET    /api/v1/explorer/stocks/:symbol/news # Get stock news
GET    /api/v1/explorer/stocks/:symbol/financials # Get financial statements
GET    /api/v1/explorer/market/overview # Get market overview
GET    /api/v1/explorer/market/sectors # Get sector performance
GET    /api/v1/explorer/market/trending # Get trending stocks

GET    /api/v1/explorer/watchlist     # Get user watchlist
POST   /api/v1/explorer/watchlist     # Add stock to watchlist
DELETE /api/v1/explorer/watchlist/:symbol # Remove from watchlist
PUT    /api/v1/explorer/watchlist/:symbol # Update watchlist item
```

### Retirement Simulator Module (`/api/v1/simulator`)
```
POST   /api/v1/simulator/calculate    # Run retirement calculation
GET    /api/v1/simulator/scenarios    # Get saved scenarios
POST   /api/v1/simulator/scenarios    # Save new scenario
GET    /api/v1/simulator/scenarios/:id # Get specific scenario
PUT    /api/v1/simulator/scenarios/:id # Update scenario
DELETE /api/v1/simulator/scenarios/:id # Delete scenario
POST   /api/v1/simulator/compare      # Compare multiple scenarios
GET    /api/v1/simulator/assumptions  # Get default assumptions
POST   /api/v1/simulator/export       # Export results to PDF/Excel
```

### Portfolio Lab Module (`/api/v1/portfolio-lab`)
```
POST   /api/v1/portfolio-lab/execute  # Execute code in sandbox
GET    /api/v1/portfolio-lab/projects # Get user projects
POST   /api/v1/portfolio-lab/projects # Create new project
GET    /api/v1/portfolio-lab/projects/:id # Get project details
PUT    /api/v1/portfolio-lab/projects/:id # Update project
DELETE /api/v1/portfolio-lab/projects/:id # Delete project
POST   /api/v1/portfolio-lab/projects/:id/fork # Fork project

GET    /api/v1/portfolio-lab/templates # Get code templates
GET    /api/v1/portfolio-lab/templates/:id # Get template details
POST   /api/v1/portfolio-lab/templates # Create custom template
GET    /api/v1/portfolio-lab/data/market # Get market data for analysis
GET    /api/v1/portfolio-lab/data/historical # Get historical data
```

### Quiz Arena Module (`/api/v1/quiz-arena`)
```
GET    /api/v1/quiz-arena/rooms       # Get available rooms
POST   /api/v1/quiz-arena/rooms       # Create new room
GET    /api/v1/quiz-arena/rooms/:id   # Get room details
PUT    /api/v1/quiz-arena/rooms/:id   # Update room settings
DELETE /api/v1/quiz-arena/rooms/:id   # Delete room
POST   /api/v1/quiz-arena/rooms/:id/join # Join room
POST   /api/v1/quiz-arena/rooms/:id/leave # Leave room

GET    /api/v1/quiz-arena/questions   # Get questions (admin)
POST   /api/v1/quiz-arena/questions   # Create question (admin)
GET    /api/v1/quiz-arena/categories  # Get question categories
GET    /api/v1/quiz-arena/leaderboard # Get global leaderboard
GET    /api/v1/quiz-arena/stats       # Get user statistics
GET    /api/v1/quiz-arena/achievements # Get user achievements
```

## Service Layer Architecture

### 1. Authentication Service
```typescript
class AuthService {
  // User registration and login
  async register(userData: RegisterDto): Promise<UserResponse>
  async login(credentials: LoginDto): Promise<AuthResponse>
  async logout(userId: string): Promise<void>
  
  // Token management
  async generateTokens(userId: string): Promise<TokenPair>
  async refreshToken(refreshToken: string): Promise<TokenPair>
  async validateToken(token: string): Promise<TokenPayload>
  
  // Password management
  async changePassword(userId: string, passwords: ChangePasswordDto): Promise<void>
  async forgotPassword(email: string): Promise<void>
  async resetPassword(token: string, newPassword: string): Promise<void>
  
  // Email verification
  async sendVerificationEmail(userId: string): Promise<void>
  async verifyEmail(token: string): Promise<void>
}
```

### 2. Tutor Service
```typescript
class TutorService {
  // Chat functionality
  async sendMessage(userId: string, message: string, conversationId?: string): Promise<ChatResponse>
  async getConversations(userId: string, pagination: PaginationDto): Promise<ConversationList>
  async getConversation(userId: string, conversationId: string): Promise<Conversation>
  async deleteConversation(userId: string, conversationId: string): Promise<void>
  
  // AI integration
  async processAIResponse(message: string, context: ConversationContext): Promise<string>
  async generateSuggestions(userId: string): Promise<string[]>
  async getTopics(): Promise<Topic[]>
  
  // Feedback and analytics
  async submitFeedback(userId: string, messageId: string, feedback: FeedbackDto): Promise<void>
  async trackUsage(userId: string, action: string, metadata?: any): Promise<void>
}
```

### 3. Explorer Service
```typescript
class ExplorerService {
  // Stock search and data
  async searchStocks(query: string, filters: StockFilters): Promise<StockSearchResult[]>
  async getStockDetails(symbol: string): Promise<StockDetails>
  async getStockChart(symbol: string, timeframe: string): Promise<ChartData>
  async getStockNews(symbol: string, limit: number): Promise<NewsItem[]>
  async getFinancialStatements(symbol: string): Promise<FinancialStatements>
  
  // Market data
  async getMarketOverview(): Promise<MarketOverview>
  async getSectorPerformance(): Promise<SectorData[]>
  async getTrendingStocks(): Promise<TrendingStock[]>
  
  // Watchlist management
  async getWatchlist(userId: string): Promise<WatchlistItem[]>
  async addToWatchlist(userId: string, symbol: string): Promise<WatchlistItem>
  async removeFromWatchlist(userId: string, symbol: string): Promise<void>
  async updateWatchlistItem(userId: string, symbol: string, updates: WatchlistUpdateDto): Promise<WatchlistItem>
}
```

### 4. Simulator Service
```typescript
class SimulatorService {
  // Retirement calculations
  async calculateRetirement(inputs: RetirementInputs): Promise<RetirementProjection>
  async compareScenarios(scenarioIds: string[]): Promise<ScenarioComparison>
  
  // Scenario management
  async saveScenario(userId: string, scenario: ScenarioDto): Promise<Scenario>
  async getScenarios(userId: string): Promise<Scenario[]>
  async getScenario(userId: string, scenarioId: string): Promise<Scenario>
  async updateScenario(userId: string, scenarioId: string, updates: ScenarioUpdateDto): Promise<Scenario>
  async deleteScenario(userId: string, scenarioId: string): Promise<void>
  
  // Assumptions and defaults
  async getDefaultAssumptions(): Promise<RetirementAssumptions>
  async updateUserAssumptions(userId: string, assumptions: RetirementAssumptions): Promise<void>
  
  // Export functionality
  async exportResults(userId: string, scenarioId: string, format: 'pdf' | 'excel'): Promise<Buffer>
}
```

### 5. Portfolio Lab Service
```typescript
class PortfolioLabService {
  // Code execution
  async executeCode(userId: string, code: string, language: string): Promise<ExecutionResult>
  async validateCode(code: string, language: string): Promise<ValidationResult>
  
  // Project management
  async createProject(userId: string, project: ProjectDto): Promise<Project>
  async getProjects(userId: string): Promise<Project[]>
  async getProject(userId: string, projectId: string): Promise<Project>
  async updateProject(userId: string, projectId: string, updates: ProjectUpdateDto): Promise<Project>
  async deleteProject(userId: string, projectId: string): Promise<void>
  async forkProject(userId: string, projectId: string): Promise<Project>
  
  // Template management
  async getTemplates(category?: string): Promise<Template[]>
  async getTemplate(templateId: string): Promise<Template>
  async createTemplate(userId: string, template: TemplateDto): Promise<Template>
  
  // Data access for analysis
  async getMarketData(symbols: string[], timeframe: string): Promise<MarketDataResponse>
  async getHistoricalData(symbol: string, startDate: Date, endDate: Date): Promise<HistoricalData[]>
}
```

### 6. Quiz Arena Service
```typescript
class QuizArenaService {
  // Room management
  async createRoom(userId: string, roomConfig: RoomConfigDto): Promise<Room>
  async getRooms(filters: RoomFilters): Promise<Room[]>
  async getRoom(roomId: string): Promise<Room>
  async joinRoom(userId: string, roomId: string): Promise<RoomJoinResult>
  async leaveRoom(userId: string, roomId: string): Promise<void>
  async updateRoom(userId: string, roomId: string, updates: RoomUpdateDto): Promise<Room>
  async deleteRoom(userId: string, roomId: string): Promise<void>
  
  // Game logic
  async startGame(roomId: string): Promise<GameSession>
  async submitAnswer(userId: string, gameId: string, questionId: string, answer: string): Promise<AnswerResult>
  async endGame(gameId: string): Promise<GameResults>
  
  // Questions and content
  async getQuestions(category: string, difficulty: string, count: number): Promise<Question[]>
  async createQuestion(question: QuestionDto): Promise<Question>
  async getCategories(): Promise<Category[]>
  
  // Statistics and leaderboard
  async getLeaderboard(timeframe: string, category?: string): Promise<LeaderboardEntry[]>
  async getUserStats(userId: string): Promise<UserStats>
  async getAchievements(userId: string): Promise<Achievement[]>
  async updateAchievements(userId: string, gameResults: GameResults): Promise<Achievement[]>
}
```

## Middleware Architecture

### Request Processing Pipeline
```typescript
// Express middleware stack
app.use(helmet());                    // Security headers
app.use(cors(corsOptions));          // CORS configuration
app.use(compression());              // Response compression
app.use(express.json({ limit: '10mb' })); // JSON parsing
app.use(express.urlencoded({ extended: true })); // URL encoding
app.use(morgan('combined'));         // HTTP logging
app.use(rateLimiter);               // Rate limiting
app.use(requestId);                 // Request ID generation
app.use(errorHandler);              // Global error handling
```

### Custom Middleware
```typescript
// Authentication middleware
const authenticateToken = async (req: Request, res: Response, next: NextFunction) => {
  const token = extractTokenFromHeader(req.headers.authorization);
  if (!token) return res.status(401).json({ error: 'Access token required' });
  
  try {
    const payload = await authService.validateToken(token);
    req.user = payload;
    next();
  } catch (error) {
    return res.status(401).json({ error: 'Invalid token' });
  }
};

// Authorization middleware
const requirePermission = (permission: string) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user?.permissions.includes(permission)) {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }
    next();
  };
};

// Rate limiting middleware
const createRateLimiter = (windowMs: number, max: number) => {
  return rateLimit({
    windowMs,
    max,
    message: 'Too many requests from this IP',
    standardHeaders: true,
    legacyHeaders: false,
  });
};

// Request validation middleware
const validateRequest = (schema: Joi.Schema) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const { error } = schema.validate(req.body);
    if (error) {
      return res.status(400).json({
        error: 'Validation failed',
        details: error.details.map(d => d.message)
      });
    }
    next();
  };
};
```

## Error Handling Strategy

### Error Types and Codes
```typescript
enum ErrorCode {
  // Authentication errors
  INVALID_CREDENTIALS = 'AUTH_001',
  TOKEN_EXPIRED = 'AUTH_002',
  INSUFFICIENT_PERMISSIONS = 'AUTH_003',
  
  // Validation errors
  INVALID_INPUT = 'VAL_001',
  MISSING_REQUIRED_FIELD = 'VAL_002',
  INVALID_FORMAT = 'VAL_003',
  
  // Business logic errors
  RESOURCE_NOT_FOUND = 'BIZ_001',
  RESOURCE_ALREADY_EXISTS = 'BIZ_002',
  OPERATION_NOT_ALLOWED = 'BIZ_003',
  
  // External service errors
  EXTERNAL_API_ERROR = 'EXT_001',
  RATE_LIMIT_EXCEEDED = 'EXT_002',
  SERVICE_UNAVAILABLE = 'EXT_003',
  
  // System errors
  DATABASE_ERROR = 'SYS_001',
  INTERNAL_SERVER_ERROR = 'SYS_002',
  CONFIGURATION_ERROR = 'SYS_003'
}

class AppError extends Error {
  constructor(
    public code: ErrorCode,
    public message: string,
    public statusCode: number = 500,
    public details?: any
  ) {
    super(message);
    this.name = 'AppError';
  }
}
```

### Global Error Handler
```typescript
const errorHandler = (error: Error, req: Request, res: Response, next: NextFunction) => {
  const requestId = req.id;
  
  // Log error
  logger.error('Request error', {
    requestId,
    error: error.message,
    stack: error.stack,
    url: req.url,
    method: req.method,
    userId: req.user?.id
  });
  
  // Handle known errors
  if (error instanceof AppError) {
    return res.status(error.statusCode).json({
      success: false,
      error: {
        code: error.code,
        message: error.message,
        details: error.details,
        timestamp: new Date().toISOString(),
        requestId
      }
    });
  }
  
  // Handle validation errors
  if (error.name === 'ValidationError') {
    return res.status(400).json({
      success: false,
      error: {
        code: ErrorCode.INVALID_INPUT,
        message: 'Validation failed',
        details: error.message,
        timestamp: new Date().toISOString(),
        requestId
      }
    });
  }
  
  // Handle unknown errors
  return res.status(500).json({
    success: false,
    error: {
      code: ErrorCode.INTERNAL_SERVER_ERROR,
      message: 'Internal server error',
      timestamp: new Date().toISOString(),
      requestId
    }
  });
};
```

## Caching Strategy

### Redis Caching Layers
```typescript
// Cache configuration
const cacheConfig = {
  // API response caching
  apiCache: {
    ttl: 300, // 5 minutes
    prefix: 'api:',
    keys: ['market-data', 'stock-details', 'news']
  },
  
  // Session caching
  sessionCache: {
    ttl: 86400, // 24 hours
    prefix: 'session:',
    keys: ['user-session', 'auth-token']
  },
  
  // User data caching
  userCache: {
    ttl: 3600, // 1 hour
    prefix: 'user:',
    keys: ['profile', 'preferences', 'watchlist']
  },
  
  // Real-time data caching
  realtimeCache: {
    ttl: 60, // 1 minute
    prefix: 'realtime:',
    keys: ['stock-prices', 'market-status']
  }
};

// Cache service implementation
class CacheService {
  async get<T>(key: string): Promise<T | null>
  async set(key: string, value: any, ttl?: number): Promise<void>
  async del(key: string): Promise<void>
  async exists(key: string): Promise<boolean>
  async flush(pattern: string): Promise<void>
}
```

## API Documentation Strategy

### OpenAPI/Swagger Configuration
```typescript
const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'BeaconWealth API',
      version: '1.0.0',
      description: 'Comprehensive financial platform API',
      contact: {
        name: 'BeaconWealth Team',
        email: 'api@beaconwealth.com'
      }
    },
    servers: [
      {
        url: 'http://localhost:3000/api/v1',
        description: 'Development server'
      },
      {
        url: 'https://api.beaconwealth.com/v1',
        description: 'Production server'
      }
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT'
        }
      }
    },
    security: [
      {
        bearerAuth: []
      }
    ]
  },
  apis: ['./src/modules/*/routes/*.ts']
};
```

This backend architecture provides a robust, scalable, and maintainable foundation for the BeaconWealth platform, with clear separation of concerns, comprehensive error handling, and efficient caching strategies.