# BeaconWealth - Frontend Architecture & Component Design

## Application Routing Structure

### Route Hierarchy
```
/ (Root)
├── /auth
│   ├── /login
│   ├── /register
│   └── /forgot-password
├── /dashboard (Protected)
│   ├── / (Dashboard Home)
│   ├── /tutor (AI Tutor Module)
│   │   ├── / (Chat Interface)
│   │   └── /history (Chat History)
│   ├── /explorer (Stock Explorer Module)
│   │   ├── / (Search & Overview)
│   │   ├── /stock/:symbol (Stock Details)
│   │   └── /watchlist (User Watchlist)
│   ├── /simulator (Retirement Simulator Module)
│   │   ├── / (Calculator Interface)
│   │   ├── /scenarios (Saved Scenarios)
│   │   └── /results/:id (Simulation Results)
│   ├── /portfolio-lab (Code Sandbox Module)
│   │   ├── / (Sandbox Interface)
│   │   ├── /templates (Code Templates)
│   │   └── /saved/:id (Saved Projects)
│   ├── /quiz-arena (Multiplayer Quiz Module)
│   │   ├── / (Lobby)
│   │   ├── /create (Create Room)
│   │   ├── /join/:roomId (Join Room)
│   │   ├── /game/:roomId (Active Game)
│   │   └── /leaderboard (Global Leaderboard)
│   └── /profile (User Profile)
│       ├── / (Profile Overview)
│       ├── /settings (Account Settings)
│       └── /achievements (User Achievements)
└── /public
    ├── /about (About Page)
    ├── /features (Feature Overview)
    └── /demo (Demo Mode - Offline Capable)
```

## Component Hierarchy Architecture

### Root Application Structure
```
App
├── Router
├── GlobalProviders
│   ├── ReduxProvider
│   ├── ThemeProvider
│   ├── AuthProvider
│   └── SocketProvider
├── GlobalComponents
│   ├── ErrorBoundary
│   ├── LoadingSpinner
│   ├── NotificationSystem
│   └── OfflineIndicator
└── Routes
    ├── PublicRoutes
    ├── AuthRoutes
    └── ProtectedRoutes
```

### Layout Components
```
MainLayout
├── Header
│   ├── Logo
│   ├── Navigation
│   │   ├── NavItem
│   │   └── MobileMenu
│   ├── UserMenu
│   │   ├── ProfileDropdown
│   │   └── NotificationBell
│   └── ThemeToggle
├── Sidebar (Dashboard only)
│   ├── ModuleNavigation
│   ├── QuickActions
│   └── StatusIndicators
├── MainContent
│   ├── Breadcrumbs
│   ├── PageHeader
│   └── ContentArea
└── Footer
    ├── Links
    ├── SocialMedia
    └── Copyright
```

## Module-Specific Component Architecture

### 1. AI Tutor Module (`/modules/tutor/`)
```
TutorModule
├── TutorLayout
│   ├── ChatInterface
│   │   ├── MessageList
│   │   │   ├── MessageBubble
│   │   │   │   ├── UserMessage
│   │   │   │   ├── AIMessage
│   │   │   │   └── SystemMessage
│   │   │   ├── TypingIndicator
│   │   │   └── MessageActions
│   │   ├── InputArea
│   │   │   ├── MessageInput
│   │   │   ├── AttachmentButton
│   │   │   ├── SendButton
│   │   │   └── VoiceInput
│   │   └── ChatControls
│   │       ├── ClearChat
│   │       ├── ExportChat
│   │       └── ChatSettings
│   ├── Sidebar
│   │   ├── ChatHistory
│   │   ├── QuickPrompts
│   │   ├── TopicSuggestions
│   │   └── LearningProgress
│   └── ContextPanel
│       ├── RelatedResources
│       ├── FinancialCalculators
│       └── MarketData
```

### 2. Stock Explorer Module (`/modules/explorer/`)
```
ExplorerModule
├── ExplorerLayout
│   ├── SearchInterface
│   │   ├── StockSearch
│   │   │   ├── SearchInput
│   │   │   ├── SearchSuggestions
│   │   │   └── RecentSearches
│   │   ├── FilterPanel
│   │   │   ├── SectorFilter
│   │   │   ├── PriceRangeFilter
│   │   │   └── MarketCapFilter
│   │   └── SortControls
│   ├── ResultsArea
│   │   ├── StockList
│   │   │   ├── StockCard
│   │   │   │   ├── StockInfo
│   │   │   │   ├── PriceDisplay
│   │   │   │   ├── MiniChart
│   │   │   │   └── ActionButtons
│   │   │   └── LoadMoreButton
│   │   └── ListView
│   │       ├── StockTable
│   │       └── TableControls
│   ├── StockDetails
│   │   ├── StockHeader
│   │   │   ├── CompanyInfo
│   │   │   ├── PriceInfo
│   │   │   └── ActionButtons
│   │   ├── ChartContainer
│   │   │   ├── PriceChart
│   │   │   ├── VolumeChart
│   │   │   ├── TechnicalIndicators
│   │   │   └── ChartControls
│   │   ├── FinancialData
│   │   │   ├── KeyMetrics
│   │   │   ├── FinancialStatements
│   │   │   └── RatiosAnalysis
│   │   └── NewsSection
│   │       ├── NewsList
│   │       └── NewsItem
│   └── Watchlist
│       ├── WatchlistHeader
│       ├── WatchlistItems
│       └── WatchlistControls
```

### 3. Retirement Simulator Module (`/modules/simulator/`)
```
SimulatorModule
├── SimulatorLayout
│   ├── InputPanel
│   │   ├── PersonalInfo
│   │   │   ├── AgeInput
│   │   │   ├── RetirementAgeInput
│   │   │   └── LifeExpectancyInput
│   │   ├── FinancialInputs
│   │   │   ├── CurrentSavingsInput
│   │   │   ├── MonthlyContributionInput
│   │   │   ├── EmployerMatchInput
│   │   │   └── SalaryInput
│   │   ├── AssumptionsPanel
│   │   │   ├── ReturnRateSlider
│   │   │   ├── InflationRateSlider
│   │   │   └── SalaryGrowthSlider
│   │   └── ScenarioControls
│   │       ├── SaveScenario
│   │       ├── LoadScenario
│   │       └── CompareScenarios
│   ├── VisualizationArea
│   │   ├── ProjectionChart
│   │   │   ├── SavingsGrowthChart
│   │   │   ├── ContributionBreakdown
│   │   │   └── ChartLegend
│   │   ├── MilestoneIndicators
│   │   └── InteractiveTimeline
│   ├── ResultsPanel
│   │   ├── SummaryCards
│   │   │   ├── TotalSavingsCard
│   │   │   ├── MonthlyIncomeCard
│   │   │   ├── ReplacementRatioCard
│   │   │   └── ShortfallCard
│   │   ├── DetailedBreakdown
│   │   │   ├── YearByYearTable
│   │   │   └── ContributionAnalysis
│   │   └── RecommendationsPanel
│   │       ├── ActionItems
│   │       └── OptimizationSuggestions
│   └── ScenarioComparison
│       ├── ComparisonChart
│       ├── ScenarioTable
│       └── DifferenceAnalysis
```

### 4. Portfolio Lab Module (`/modules/portfolio-lab/`)
```
PortfolioLabModule
├── LabLayout
│   ├── CodeEditor
│   │   ├── EditorContainer
│   │   │   ├── MonacoEditor
│   │   │   ├── EditorTabs
│   │   │   └── EditorControls
│   │   ├── FileExplorer
│   │   │   ├── FileTree
│   │   │   ├── FileActions
│   │   │   └── NewFileButton
│   │   └── EditorToolbar
│   │       ├── RunButton
│   │       ├── SaveButton
│   │       ├── FormatButton
│   │       └── SettingsButton
│   ├── OutputPanel
│   │   ├── ConsoleOutput
│   │   │   ├── OutputLog
│   │   │   ├── ErrorDisplay
│   │   │   └── ClearButton
│   │   ├── VisualizationArea
│   │   │   ├── ChartOutput
│   │   │   ├── TableOutput
│   │   │   └── CustomVisuals
│   │   └── ResultsPanel
│   │       ├── CalculationResults
│   │       ├── PerformanceMetrics
│   │       └── ExportOptions
│   ├── TemplateLibrary
│   │   ├── TemplateCategories
│   │   │   ├── PortfolioAnalysis
│   │   │   ├── RiskModeling
│   │   │   ├── BacktestingStrategies
│   │   │   └── TechnicalAnalysis
│   │   ├── TemplateCard
│   │   │   ├── TemplatePreview
│   │   │   ├── TemplateInfo
│   │   │   └── UseTemplateButton
│   │   └── CustomTemplates
│   │       ├── SaveAsTemplate
│   │       └── ManageTemplates
│   └── DataPanel
│       ├── MarketDataFeed
│       ├── HistoricalData
│       ├── PortfolioData
│       └── DataImportExport
```

### 5. Quiz Arena Module (`/modules/quiz-arena/`)
```
QuizArenaModule
├── ArenaLayout
│   ├── LobbyInterface
│   │   ├── RoomList
│   │   │   ├── RoomCard
│   │   │   │   ├── RoomInfo
│   │   │   │   ├── PlayerCount
│   │   │   │   └── JoinButton
│   │   │   └── RefreshButton
│   │   ├── CreateRoomPanel
│   │   │   ├── RoomSettings
│   │   │   │   ├── RoomNameInput
│   │   │   │   ├── MaxPlayersSelect
│   │   │   │   ├── DifficultySelect
│   │   │   │   └── CategorySelect
│   │   │   └── CreateButton
│   │   └── PlayerStats
│   │       ├── UserRanking
│   │       ├── RecentGames
│   │       └── Achievements
│   ├── GameInterface
│   │   ├── GameHeader
│   │   │   ├── RoomInfo
│   │   │   ├── Timer
│   │   │   ├── QuestionCounter
│   │   │   └── LeaveButton
│   │   ├── PlayerList
│   │   │   ├── PlayerCard
│   │   │   │   ├── PlayerAvatar
│   │   │   │   ├── PlayerName
│   │   │   │   ├── PlayerScore
│   │   │   │   └── PlayerStatus
│   │   │   └── SpectatorCount
│   │   ├── QuestionArea
│   │   │   ├── QuestionDisplay
│   │   │   │   ├── QuestionText
│   │   │   │   ├── QuestionImage
│   │   │   │   └── QuestionCategory
│   │   │   ├── AnswerOptions
│   │   │   │   ├── AnswerButton
│   │   │   │   └── AnswerFeedback
│   │   │   └── ProgressBar
│   │   ├── ChatPanel
│   │   │   ├── GameChat
│   │   │   ├── ChatInput
│   │   │   └── ChatControls
│   │   └── PowerUps
│   │       ├── PowerUpInventory
│   │       ├── PowerUpButton
│   │       └── PowerUpEffects
│   ├── ResultsInterface
│   │   ├── FinalScoreboard
│   │   │   ├── WinnerAnnouncement
│   │   │   ├── PlayerRankings
│   │   │   └── ScoreBreakdown
│   │   ├── GameStatistics
│   │   │   ├── AccuracyStats
│   │   │   ├── SpeedStats
│   │   │   └── CategoryPerformance
│   │   ├── Achievements
│   │   │   ├── NewAchievements
│   │   │   └── ProgressUpdates
│   │   └── NextGameOptions
│   │       ├── PlayAgainButton
│   │       ├── NewRoomButton
│   │       └── ReturnToLobby
│   └── Leaderboard
│       ├── GlobalRankings
│       ├── FilterControls
│       ├── TimeRangeSelector
│       └── PlayerProfile
```

## Shared Component Library

### Common UI Components
```
SharedComponents
├── Forms
│   ├── Input
│   ├── Select
│   ├── Checkbox
│   ├── RadioButton
│   ├── Slider
│   ├── DatePicker
│   └── FormValidation
├── Navigation
│   ├── Button
│   ├── Link
│   ├── Breadcrumbs
│   ├── Pagination
│   └── Tabs
├── Data Display
│   ├── Table
│   ├── Card
│   ├── Badge
│   ├── Avatar
│   ├── Tooltip
│   └── Progress
├── Feedback
│   ├── Alert
│   ├── Modal
│   ├── Toast
│   ├── Skeleton
│   └── EmptyState
├── Charts
│   ├── LineChart
│   ├── BarChart
│   ├── PieChart
│   ├── CandlestickChart
│   └── Sparkline
└── Layout
    ├── Container
    ├── Grid
    ├── Flex
    ├── Spacer
    └── Divider
```

## State Management Architecture

### Redux Store Structure
```
RootState
├── auth
│   ├── user
│   ├── isAuthenticated
│   ├── token
│   └── permissions
├── ui
│   ├── theme
│   ├── sidebar
│   ├── modals
│   └── notifications
├── tutor
│   ├── conversations
│   ├── activeChat
│   ├── chatHistory
│   └── preferences
├── explorer
│   ├── searchResults
│   ├── selectedStock
│   ├── watchlist
│   ├── marketData
│   └── filters
├── simulator
│   ├── scenarios
│   ├── activeScenario
│   ├── results
│   └── assumptions
├── portfolioLab
│   ├── projects
│   ├── activeProject
│   ├── templates
│   ├── executionResults
│   └── settings
├── quizArena
│   ├── rooms
│   ├── activeGame
│   ├── playerStats
│   ├── leaderboard
│   └── gameHistory
└── api
    ├── loading
    ├── errors
    └── cache
```

### RTK Query API Slices
```
API Services
├── authApi
│   ├── login
│   ├── register
│   ├── refreshToken
│   └── logout
├── tutorApi
│   ├── sendMessage
│   ├── getChatHistory
│   └── clearChat
├── explorerApi
│   ├── searchStocks
│   ├── getStockDetails
│   ├── getMarketData
│   └── manageWatchlist
├── simulatorApi
│   ├── runSimulation
│   ├── saveScenario
│   ├── getScenarios
│   └── compareScenarios
├── portfolioLabApi
│   ├── executeCode
│   ├── saveProject
│   ├── getTemplates
│   └── getMarketData
└── quizArenaApi
    ├── getRooms
    ├── createRoom
    ├── joinRoom
    ├── submitAnswer
    └── getLeaderboard
```

## Routing Configuration

### Route Guards & Protection
```typescript
// Route protection levels
enum RouteProtection {
  PUBLIC = 'public',           // Accessible to all users
  AUTH_REQUIRED = 'auth',      // Requires authentication
  VERIFIED_ONLY = 'verified',  // Requires email verification
  PREMIUM_ONLY = 'premium'     // Requires premium subscription
}

// Route configuration
interface RouteConfig {
  path: string;
  component: React.ComponentType;
  protection: RouteProtection;
  permissions?: string[];
  preload?: boolean;
  offline?: boolean;
}
```

### Lazy Loading Strategy
```typescript
// Module-based code splitting
const TutorModule = lazy(() => import('./modules/tutor/TutorModule'));
const ExplorerModule = lazy(() => import('./modules/explorer/ExplorerModule'));
const SimulatorModule = lazy(() => import('./modules/simulator/SimulatorModule'));
const PortfolioLabModule = lazy(() => import('./modules/portfolio-lab/PortfolioLabModule'));
const QuizArenaModule = lazy(() => import('./modules/quiz-arena/QuizArenaModule'));

// Component-level code splitting for heavy components
const ChartContainer = lazy(() => import('./components/ChartContainer'));
const CodeEditor = lazy(() => import('./components/CodeEditor'));
```

## Responsive Design Strategy

### Breakpoint System
```css
/* Tailwind CSS breakpoints */
sm: 640px   /* Mobile landscape */
md: 768px   /* Tablet portrait */
lg: 1024px  /* Tablet landscape / Small desktop */
xl: 1280px  /* Desktop */
2xl: 1536px /* Large desktop */
```

### Component Responsiveness
- **Mobile-first approach**: Base styles for mobile, progressive enhancement
- **Adaptive layouts**: Different layouts for different screen sizes
- **Touch-friendly**: Larger touch targets, gesture support
- **Performance**: Optimized images, lazy loading, reduced animations on mobile

## Accessibility (a11y) Considerations

### WCAG 2.1 AA Compliance
- **Keyboard Navigation**: Full keyboard accessibility
- **Screen Reader Support**: Proper ARIA labels and roles
- **Color Contrast**: Minimum 4.5:1 contrast ratio
- **Focus Management**: Visible focus indicators, logical tab order
- **Alternative Text**: Images and charts with descriptive alt text
- **Form Accessibility**: Proper labels, error messages, validation

### Accessibility Testing Strategy
- **Automated Testing**: axe-core integration in tests
- **Manual Testing**: Keyboard navigation, screen reader testing
- **User Testing**: Testing with users who have disabilities

This frontend architecture provides a scalable, maintainable, and user-friendly foundation for the BeaconWealth platform while ensuring excellent performance and accessibility.