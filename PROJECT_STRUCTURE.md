# BeaconWealth - Project Structure & Organization

## Monorepo Structure Overview

```
beaconwealth/
├── apps/
│   ├── frontend/                 # React + TypeScript client application
│   ├── backend/                  # Node.js + Express API server
│   └── sandbox/                  # Isolated code execution environment
├── packages/
│   ├── shared/                   # Shared types, utilities, constants
│   ├── ui-components/            # Reusable UI component library
│   └── financial-utils/          # Financial calculation utilities
├── infrastructure/
│   ├── docker/                   # Docker configurations
│   ├── nginx/                    # Reverse proxy configuration
│   └── monitoring/               # Logging and monitoring setup
├── docs/
│   ├── api/                      # API documentation
│   ├── architecture/             # Architecture diagrams and docs
│   └── deployment/               # Deployment guides
├── scripts/
│   ├── build.sh                  # Build automation
│   ├── dev.sh                    # Development startup
│   └── deploy.sh                 # Deployment automation
├── .github/
│   └── workflows/                # CI/CD pipelines
├── docker-compose.yml            # Development environment
├── docker-compose.prod.yml       # Production environment
├── package.json                  # Root package configuration
├── tsconfig.json                 # Root TypeScript configuration
└── README.md                     # Project documentation
```

## Frontend Application Structure (`apps/frontend/`)

```
frontend/
├── public/
│   ├── index.html
│   ├── manifest.json
│   └── assets/
│       ├── icons/
│       ├── images/
│       └── sounds/               # Retro UI sound effects
├── src/
│   ├── components/               # Reusable UI components
│   │   ├── common/               # Generic components
│   │   ├── layout/               # Layout components
│   │   └── forms/                # Form components
│   ├── modules/                  # Feature modules
│   │   ├── tutor/                # AI Tutor module
│   │   │   ├── components/
│   │   │   ├── hooks/
│   │   │   ├── services/
│   │   │   └── types/
│   │   ├── explorer/             # Stock Explorer module
│   │   │   ├── components/
│   │   │   ├── hooks/
│   │   │   ├── services/
│   │   │   └── types/
│   │   ├── simulator/            # Retirement Simulator module
│   │   │   ├── components/
│   │   │   ├── hooks/
│   │   │   ├── services/
│   │   │   └── types/
│   │   ├── portfolio-lab/        # Code Sandbox module
│   │   │   ├── components/
│   │   │   ├── hooks/
│   │   │   ├── services/
│   │   │   └── types/
│   │   └── quiz-arena/           # Multiplayer Quiz module
│   │       ├── components/
│   │       ├── hooks/
│   │       ├── services/
│   │       └── types/
│   ├── shared/                   # Shared frontend code
│   │   ├── hooks/                # Custom React hooks
│   │   ├── services/             # API services
│   │   ├── utils/                # Utility functions
│   │   ├── constants/            # Application constants
│   │   └── types/                # TypeScript type definitions
│   ├── styles/                   # Global styles and themes
│   │   ├── globals.css
│   │   ├── themes/
│   │   │   ├── retro.css         # Retro theme with neon accents
│   │   │   └── variables.css     # CSS custom properties
│   │   └── components/           # Component-specific styles
│   ├── store/                    # State management
│   │   ├── index.ts              # Store configuration
│   │   ├── slices/               # Redux Toolkit slices
│   │   └── middleware/           # Custom middleware
│   ├── router/                   # Application routing
│   │   ├── index.tsx
│   │   ├── routes.tsx
│   │   └── guards/               # Route guards
│   ├── App.tsx                   # Root application component
│   ├── main.tsx                  # Application entry point
│   └── vite-env.d.ts            # Vite type definitions
├── package.json
├── tsconfig.json
├── vite.config.ts
├── tailwind.config.js
└── .env.example
```

## Backend Application Structure (`apps/backend/`)

```
backend/
├── src/
│   ├── modules/                  # Feature modules
│   │   ├── auth/                 # Authentication & authorization
│   │   │   ├── controllers/
│   │   │   ├── services/
│   │   │   ├── middleware/
│   │   │   ├── models/
│   │   │   └── routes/
│   │   ├── tutor/                # AI Tutor API
│   │   │   ├── controllers/
│   │   │   ├── services/
│   │   │   ├── models/
│   │   │   └── routes/
│   │   ├── explorer/             # Stock data API
│   │   │   ├── controllers/
│   │   │   ├── services/
│   │   │   ├── models/
│   │   │   └── routes/
│   │   ├── simulator/            # Retirement calculations API
│   │   │   ├── controllers/
│   │   │   ├── services/
│   │   │   ├── models/
│   │   │   └── routes/
│   │   ├── portfolio-lab/        # Code execution API
│   │   │   ├── controllers/
│   │   │   ├── services/
│   │   │   ├── models/
│   │   │   └── routes/
│   │   └── quiz-arena/           # Quiz and real-time API
│   │       ├── controllers/
│   │       ├── services/
│   │       ├── models/
│   │       ├── routes/
│   │       └── websocket/        # WebSocket handlers
│   ├── shared/                   # Shared backend code
│   │   ├── middleware/           # Express middleware
│   │   ├── services/             # Shared services
│   │   ├── utils/                # Utility functions
│   │   ├── types/                # TypeScript types
│   │   ├── constants/            # Application constants
│   │   └── validators/           # Input validation schemas
│   ├── database/                 # Database configuration
│   │   ├── migrations/           # Database migrations
│   │   ├── seeds/                # Database seeds
│   │   ├── models/               # Database models
│   │   └── connection.ts         # Database connection
│   ├── config/                   # Application configuration
│   │   ├── database.ts
│   │   ├── redis.ts
│   │   ├── auth.ts
│   │   └── environment.ts
│   ├── app.ts                    # Express application setup
│   └── server.ts                 # Server entry point
├── tests/                        # Test files
│   ├── unit/
│   ├── integration/
│   └── e2e/
├── package.json
├── tsconfig.json
├── jest.config.js
└── .env.example
```

## Sandbox Application Structure (`apps/sandbox/`)

```
sandbox/
├── src/
│   ├── executor/                 # Code execution engine
│   │   ├── javascript.ts         # JavaScript execution
│   │   ├── python.ts             # Python execution (future)
│   │   └── security.ts           # Security constraints
│   ├── api/                      # Sandbox API
│   │   ├── routes/
│   │   └── middleware/
│   ├── utils/                    # Sandbox utilities
│   └── types/                    # Type definitions
├── docker/                       # Sandbox-specific Docker configs
├── package.json
├── tsconfig.json
└── Dockerfile
```

## Shared Packages Structure

### `packages/shared/`
```
shared/
├── src/
│   ├── types/                    # Shared TypeScript types
│   │   ├── api.ts                # API request/response types
│   │   ├── user.ts               # User-related types
│   │   ├── financial.ts          # Financial data types
│   │   └── index.ts              # Type exports
│   ├── constants/                # Shared constants
│   │   ├── api.ts                # API endpoints
│   │   ├── financial.ts          # Financial constants
│   │   └── index.ts              # Constant exports
│   ├── utils/                    # Shared utilities
│   │   ├── validation.ts         # Validation helpers
│   │   ├── formatting.ts         # Data formatting
│   │   └── index.ts              # Utility exports
│   └── index.ts                  # Package entry point
├── package.json
└── tsconfig.json
```

### `packages/ui-components/`
```
ui-components/
├── src/
│   ├── components/               # Reusable UI components
│   │   ├── Button/
│   │   ├── Input/
│   │   ├── Chart/                # Financial charts
│   │   ├── CodeEditor/           # Code editor component
│   │   └── index.ts              # Component exports
│   ├── styles/                   # Component styles
│   ├── hooks/                    # Reusable hooks
│   └── index.ts                  # Package entry point
├── package.json
├── tsconfig.json
└── rollup.config.js              # Build configuration
```

### `packages/financial-utils/`
```
financial-utils/
├── src/
│   ├── calculations/             # Financial calculations
│   │   ├── retirement.ts         # Retirement planning
│   │   ├── portfolio.ts          # Portfolio analysis
│   │   ├── risk.ts               # Risk assessment
│   │   └── index.ts              # Calculation exports
│   ├── formatters/               # Data formatters
│   ├── validators/               # Financial data validation
│   └── index.ts                  # Package entry point
├── tests/                        # Unit tests
├── package.json
└── tsconfig.json
```

## Key Design Decisions

### 1. **Monorepo Benefits**
- **Shared Dependencies**: Single version management across all packages
- **Code Sharing**: Easy sharing of types, utilities, and components
- **Atomic Changes**: Cross-package changes in single commits
- **Simplified CI/CD**: Single pipeline for entire project

### 2. **Module-Based Organization**
- **Clear Boundaries**: Each feature module is self-contained
- **Scalability**: Easy to add new modules or extract to microservices
- **Team Collaboration**: Teams can work on modules independently
- **Testing**: Module-level testing strategies

### 3. **Separation of Concerns**
- **Frontend/Backend Separation**: Clear API boundaries
- **Sandbox Isolation**: Security through process isolation
- **Shared Packages**: Reusable code without duplication
- **Infrastructure as Code**: Deployment configurations versioned

### 4. **Development Experience**
- **Hot Reload**: Fast development cycles
- **Type Safety**: TypeScript throughout the stack
- **Linting/Formatting**: Consistent code quality
- **Testing**: Comprehensive test coverage

This structure supports rapid development while maintaining production-ready architecture principles.