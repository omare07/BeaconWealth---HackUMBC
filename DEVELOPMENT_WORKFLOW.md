# BeaconWealth - Development Workflow & Build Process

## Development Workflow Overview

### Git Workflow Strategy
We use a **GitFlow-inspired** workflow optimized for hackathon development with production readiness:

```
Git Branch Structure
├── main (production-ready code)
├── develop (integration branch)
├── feature/* (feature development)
├── hotfix/* (critical fixes)
└── release/* (release preparation)
```

### Branch Naming Conventions
```
feature/module-name-description    # e.g., feature/tutor-ai-integration
hotfix/critical-issue-description  # e.g., hotfix/security-vulnerability
release/version-number             # e.g., release/v1.0.0
chore/maintenance-task            # e.g., chore/update-dependencies
docs/documentation-update         # e.g., docs/api-documentation
```

## Development Environment Setup

### Prerequisites Installation
```bash
#!/bin/bash
# scripts/setup-dev.sh

echo "Setting up BeaconWealth development environment..."

# Check Node.js version
if ! command -v node &> /dev/null || [[ $(node -v | cut -d'.' -f1 | cut -d'v' -f2) -lt 18 ]]; then
    echo "Node.js 18+ is required. Please install it first."
    exit 1
fi

# Install pnpm
if ! command -v pnpm &> /dev/null; then
    echo "Installing pnpm..."
    npm install -g pnpm@8
fi

# Install Docker
if ! command -v docker &> /dev/null; then
    echo "Docker is required. Please install Docker Desktop."
    exit 1
fi

# Install dependencies
echo "Installing dependencies..."
pnpm install

# Setup environment files
echo "Setting up environment files..."
cp .env.example .env.development
cp apps/frontend/.env.example apps/frontend/.env.development
cp apps/backend/.env.example apps/backend/.env.development

# Setup Git hooks
echo "Setting up Git hooks..."
pnpm run prepare

# Start development services
echo "Starting development services..."
docker-compose -f docker-compose.dev.yml up -d postgres redis

# Run database migrations
echo "Running database migrations..."
pnpm run migrate:dev

echo "Development environment setup complete!"
echo "Run 'pnpm run dev' to start the development servers."
```

### Environment Configuration
```bash
# .env.development
NODE_ENV=development
LOG_LEVEL=debug

# Database
DATABASE_URL=postgresql://postgres:password@localhost:5432/beaconwealth_dev
REDIS_URL=redis://localhost:6379

# API Keys (add your own)
OPENAI_API_KEY=your_openai_api_key_here
# Yahoo Finance API (no API key required)
# YAHOO_FINANCE_API_KEY=not_required_for_yahoo_finance

# JWT Secrets (development only)
JWT_ACCESS_SECRET=dev_access_secret_change_in_production
JWT_REFRESH_SECRET=dev_refresh_secret_change_in_production

# Frontend URLs
REACT_APP_API_URL=http://localhost:3001
REACT_APP_SOCKET_URL=http://localhost:3001
```

## Monorepo Management

### Package.json Root Configuration
```json
{
  "name": "beaconwealth",
  "version": "1.0.0",
  "private": true,
  "description": "5-in-1 Interactive Financial Platform",
  "workspaces": [
    "apps/*",
    "packages/*"
  ],
  "scripts": {
    "dev": "concurrently \"pnpm run dev:backend\" \"pnpm run dev:frontend\" \"pnpm run dev:sandbox\"",
    "dev:frontend": "pnpm --filter frontend dev",
    "dev:backend": "pnpm --filter backend dev",
    "dev:sandbox": "pnpm --filter sandbox dev",
    "build": "pnpm run build:packages && pnpm run build:apps",
    "build:packages": "pnpm --filter './packages/*' build",
    "build:apps": "pnpm --filter './apps/*' build",
    "test": "pnpm --recursive test",
    "test:unit": "pnpm --recursive test:unit",
    "test:integration": "pnpm --recursive test:integration",
    "test:e2e": "pnpm --filter frontend test:e2e",
    "lint": "pnpm --recursive lint",
    "lint:fix": "pnpm --recursive lint:fix",
    "format": "prettier --write \"**/*.{js,jsx,ts,tsx,json,md}\"",
    "type-check": "pnpm --recursive type-check",
    "migrate": "pnpm --filter backend migrate",
    "migrate:dev": "pnpm --filter backend migrate:dev",
    "seed": "pnpm --filter backend seed",
    "docker:dev": "docker-compose -f docker-compose.dev.yml up",
    "docker:prod": "docker-compose -f docker-compose.prod.yml up",
    "docker:build": "docker-compose -f docker-compose.prod.yml build",
    "clean": "pnpm --recursive clean && rm -rf node_modules",
    "prepare": "husky install"
  },
  "devDependencies": {
    "@typescript-eslint/eslint-plugin": "^5.57.0",
    "@typescript-eslint/parser": "^5.57.0",
    "concurrently": "^7.6.0",
    "eslint": "^8.37.0",
    "eslint-config-prettier": "^8.8.0",
    "eslint-plugin-react": "^7.32.2",
    "eslint-plugin-react-hooks": "^4.6.0",
    "husky": "^8.0.3",
    "lint-staged": "^13.2.0",
    "prettier": "^2.8.7",
    "typescript": "^5.0.2"
  },
  "engines": {
    "node": ">=18.0.0",
    "pnpm": ">=8.0.0"
  },
  "packageManager": "pnpm@8.15.0"
}
```

### Workspace Configuration
```yaml
# pnpm-workspace.yaml
packages:
  - 'apps/*'
  - 'packages/*'
```

## Build Process Architecture

### Frontend Build Pipeline
```json
// apps/frontend/package.json
{
  "name": "frontend",
  "scripts": {
    "dev": "vite --host 0.0.0.0 --port 3000",
    "build": "tsc && vite build",
    "preview": "vite preview",
    "test": "vitest",
    "test:ui": "vitest --ui",
    "test:e2e": "playwright test",
    "lint": "eslint . --ext ts,tsx --report-unused-disable-directives --max-warnings 0",
    "lint:fix": "eslint . --ext ts,tsx --fix",
    "type-check": "tsc --noEmit"
  },
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-router-dom": "^6.8.1",
    "@reduxjs/toolkit": "^1.9.3",
    "react-redux": "^8.0.5",
    "socket.io-client": "^4.6.1",
    "recharts": "^2.5.0",
    "framer-motion": "^10.0.1",
    "tailwindcss": "^3.2.7"
  },
  "devDependencies": {
    "@types/react": "^18.0.28",
    "@types/react-dom": "^18.0.11",
    "@vitejs/plugin-react": "^3.1.0",
    "vite": "^4.2.0",
    "vitest": "^0.29.3",
    "@playwright/test": "^1.32.0"
  }
}
```

### Backend Build Pipeline
```json
// apps/backend/package.json
{
  "name": "backend",
  "scripts": {
    "dev": "tsx watch src/server.ts",
    "build": "tsc && tsc-alias",
    "start": "node dist/server.js",
    "test": "jest",
    "test:watch": "jest --watch",
    "test:coverage": "jest --coverage",
    "lint": "eslint . --ext .ts",
    "lint:fix": "eslint . --ext .ts --fix",
    "type-check": "tsc --noEmit",
    "migrate": "prisma migrate deploy",
    "migrate:dev": "prisma migrate dev",
    "migrate:reset": "prisma migrate reset",
    "seed": "tsx src/database/seeds/index.ts",
    "db:generate": "prisma generate",
    "db:studio": "prisma studio"
  },
  "dependencies": {
    "express": "^4.18.2",
    "socket.io": "^4.6.1",
    "@prisma/client": "^4.11.0",
    "redis": "^4.6.5",
    "jsonwebtoken": "^9.0.0",
    "bcrypt": "^5.1.0",
    "joi": "^17.8.3",
    "helmet": "^6.0.1",
    "cors": "^2.8.5",
    "express-rate-limit": "^6.7.0"
  },
  "devDependencies": {
    "@types/express": "^4.17.17",
    "@types/node": "^18.15.3",
    "@types/bcrypt": "^5.0.0",
    "@types/jsonwebtoken": "^9.0.1",
    "tsx": "^3.12.3",
    "typescript": "^5.0.2",
    "tsc-alias": "^1.8.2",
    "jest": "^29.5.0",
    "@types/jest": "^29.5.0",
    "supertest": "^6.3.3",
    "prisma": "^4.11.0"
  }
}
```

## Code Quality & Standards

### ESLint Configuration
```json
// .eslintrc.json
{
  "root": true,
  "env": {
    "browser": true,
    "es2020": true,
    "node": true
  },
  "extends": [
    "eslint:recommended",
    "@typescript-eslint/recommended",
    "prettier"
  ],
  "ignorePatterns": ["dist", ".eslintrc.cjs"],
  "parser": "@typescript-eslint/parser",
  "plugins": ["@typescript-eslint"],
  "rules": {
    "@typescript-eslint/no-unused-vars": ["error", { "argsIgnorePattern": "^_" }],
    "@typescript-eslint/no-explicit-any": "warn",
    "@typescript-eslint/explicit-function-return-type": "off",
    "@typescript-eslint/explicit-module-boundary-types": "off",
    "@typescript-eslint/no-empty-function": "warn",
    "prefer-const": "error",
    "no-var": "error",
    "no-console": ["warn", { "allow": ["warn", "error"] }]
  },
  "overrides": [
    {
      "files": ["**/*.test.ts", "**/*.test.tsx"],
      "env": {
        "jest": true
      }
    }
  ]
}
```

### Prettier Configuration
```json
// .prettierrc
{
  "semi": true,
  "trailingComma": "es5",
  "singleQuote": true,
  "printWidth": 100,
  "tabWidth": 2,
  "useTabs": false,
  "bracketSpacing": true,
  "arrowParens": "avoid"
}
```

### TypeScript Configuration
```json
// tsconfig.json (root)
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "baseUrl": ".",
    "paths": {
      "@shared/*": ["packages/shared/src/*"],
      "@ui/*": ["packages/ui-components/src/*"],
      "@financial/*": ["packages/financial-utils/src/*"]
    }
  },
  "include": ["apps/*/src", "packages/*/src"],
  "references": [
    { "path": "./apps/frontend" },
    { "path": "./apps/backend" },
    { "path": "./apps/sandbox" },
    { "path": "./packages/shared" },
    { "path": "./packages/ui-components" },
    { "path": "./packages/financial-utils" }
  ]
}
```

## Testing Strategy

### Testing Framework Configuration
```javascript
// jest.config.js (root)
module.exports = {
  projects: [
    '<rootDir>/apps/*/jest.config.js',
    '<rootDir>/packages/*/jest.config.js'
  ],
  collectCoverageFrom: [
    'apps/*/src/**/*.{ts,tsx}',
    'packages/*/src/**/*.{ts,tsx}',
    '!**/*.d.ts',
    '!**/node_modules/**'
  ],
  coverageThreshold: {
    global: {
      branches: 70,
      functions: 70,
      lines: 70,
      statements: 70
    }
  }
};
```

### Frontend Testing Setup
```javascript
// apps/frontend/jest.config.js
module.exports = {
  displayName: 'frontend',
  testEnvironment: 'jsdom',
  setupFilesAfterEnv: ['<rootDir>/src/test/setup.ts'],
  moduleNameMapping: {
    '^@/(.*)$': '<rootDir>/src/$1',
    '^@shared/(.*)$': '<rootDir>/../../packages/shared/src/$1',
    '^@ui/(.*)$': '<rootDir>/../../packages/ui-components/src/$1'
  },
  transform: {
    '^.+\\.(ts|tsx)$': 'ts-jest'
  },
  collectCoverageFrom: [
    'src/**/*.{ts,tsx}',
    '!src/**/*.d.ts',
    '!src/test/**/*'
  ]
};
```

### Backend Testing Setup
```javascript
// apps/backend/jest.config.js
module.exports = {
  displayName: 'backend',
  testEnvironment: 'node',
  setupFilesAfterEnv: ['<rootDir>/src/test/setup.ts'],
  moduleNameMapping: {
    '^@/(.*)$': '<rootDir>/src/$1',
    '^@shared/(.*)$': '<rootDir>/../../packages/shared/src/$1'
  },
  transform: {
    '^.+\\.ts$': 'ts-jest'
  },
  collectCoverageFrom: [
    'src/**/*.ts',
    '!src/**/*.d.ts',
    '!src/test/**/*'
  ]
};
```

## Git Hooks & Automation

### Husky Configuration
```json
// .husky/pre-commit
#!/usr/bin/env sh
. "$(dirname -- "$0")/_/husky.sh"

echo "Running pre-commit checks..."

# Run lint-staged
npx lint-staged

# Type check
pnpm run type-check

# Run tests
pnpm run test:unit
```

### Lint-staged Configuration
```json
// .lintstagedrc.json
{
  "*.{js,jsx,ts,tsx}": [
    "eslint --fix",
    "prettier --write"
  ],
  "*.{json,md,yml,yaml}": [
    "prettier --write"
  ],
  "apps/backend/src/**/*.ts": [
    "pnpm --filter backend test:unit --passWithNoTests"
  ],
  "apps/frontend/src/**/*.{ts,tsx}": [
    "pnpm --filter frontend test:unit --passWithNoTests"
  ]
}
```

## CI/CD Pipeline

### GitHub Actions Workflow
```yaml
# .github/workflows/ci.yml
name: CI/CD Pipeline

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main, develop]

env:
  NODE_VERSION: '18'
  PNPM_VERSION: '8'

jobs:
  # Code Quality Checks
  quality:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: ${{ env.NODE_VERSION }}
          
      - name: Setup pnpm
        uses: pnpm/action-setup@v2
        with:
          version: ${{ env.PNPM_VERSION }}
          
      - name: Install dependencies
        run: pnpm install --frozen-lockfile
        
      - name: Lint
        run: pnpm run lint
        
      - name: Type check
        run: pnpm run type-check
        
      - name: Format check
        run: pnpm exec prettier --check "**/*.{js,jsx,ts,tsx,json,md}"

  # Unit Tests
  test-unit:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: ${{ env.NODE_VERSION }}
          
      - name: Setup pnpm
        uses: pnpm/action-setup@v2
        with:
          version: ${{ env.PNPM_VERSION }}
          
      - name: Install dependencies
        run: pnpm install --frozen-lockfile
        
      - name: Run unit tests
        run: pnpm run test:unit --coverage
        
      - name: Upload coverage
        uses: codecov/codecov-action@v3

  # Integration Tests
  test-integration:
    runs-on: ubuntu-latest
    services:
      postgres:
        image: postgres:15
        env:
          POSTGRES_PASSWORD: password
          POSTGRES_DB: beaconwealth_test
        options: >-
          --health-cmd pg_isready
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5
        ports:
          - 5432:5432
          
      redis:
        image: redis:7
        options: >-
          --health-cmd "redis-cli ping"
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5
        ports:
          - 6379:6379
          
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: ${{ env.NODE_VERSION }}
          
      - name: Setup pnpm
        uses: pnpm/action-setup@v2
        with:
          version: ${{ env.PNPM_VERSION }}
          
      - name: Install dependencies
        run: pnpm install --frozen-lockfile
        
      - name: Run database migrations
        run: pnpm run migrate
        env:
          DATABASE_URL: postgresql://postgres:password@localhost:5432/beaconwealth_test
          
      - name: Run integration tests
        run: pnpm run test:integration
        env:
          DATABASE_URL: postgresql://postgres:password@localhost:5432/beaconwealth_test
          REDIS_URL: redis://localhost:6379

  # E2E Tests
  test-e2e:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: ${{ env.NODE_VERSION }}
          
      - name: Setup pnpm
        uses: pnpm/action-setup@v2
        with:
          version: ${{ env.PNPM_VERSION }}
          
      - name: Install dependencies
        run: pnpm install --frozen-lockfile
        
      - name: Install Playwright
        run: pnpm exec playwright install --with-deps
        
      - name: Start services
        run: |
          docker-compose -f docker-compose.test.yml up -d
          sleep 30
          
      - name: Run E2E tests
        run: pnpm run test:e2e
        
      - name: Upload test results
        uses: actions/upload-artifact@v3
        if: always()
        with:
          name: playwright-report
          path: apps/frontend/playwright-report/

  # Build
  build:
    runs-on: ubuntu-latest
    needs: [quality, test-unit, test-integration]
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: ${{ env.NODE_VERSION }}
          
      - name: Setup pnpm
        uses: pnpm/action-setup@v2
        with:
          version: ${{ env.PNPM_VERSION }}
          
      - name: Install dependencies
        run: pnpm install --frozen-lockfile
        
      - name: Build packages
        run: pnpm run build:packages
        
      - name: Build applications
        run: pnpm run build:apps
        
      - name: Build Docker images
        run: |
          docker build -t beaconwealth/frontend:${{ github.sha }} ./apps/frontend
          docker build -t beaconwealth/backend:${{ github.sha }} ./apps/backend
          docker build -t beaconwealth/sandbox:${{ github.sha }} ./apps/sandbox

  # Deploy (only on main branch)
  deploy:
    runs-on: ubuntu-latest
    needs: [build, test-e2e]
    if: github.ref == 'refs/heads/main'
    steps:
      - uses: actions/checkout@v3
      
      - name: Deploy to production
        run: |
          echo "Deploying to production..."
          # Add deployment steps here
```

## Development Scripts

### Quick Start Script
```bash
#!/bin/bash
# scripts/quick-start.sh

echo "🚀 Starting BeaconWealth development environment..."

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo "❌ Docker is not running. Please start Docker Desktop."
    exit 1
fi

# Start infrastructure services
echo "📦 Starting infrastructure services..."
docker-compose -f docker-compose.dev.yml up -d postgres redis

# Wait for services to be ready
echo "⏳ Waiting for services to be ready..."
sleep 10

# Run migrations
echo "🗄️ Running database migrations..."
pnpm run migrate:dev

# Seed database
echo "🌱 Seeding database..."
pnpm run seed

# Start development servers
echo "🔥 Starting development servers..."
pnpm run dev
```

### Clean Script
```bash
#!/bin/bash
# scripts/clean.sh

echo "🧹 Cleaning BeaconWealth project..."

# Stop all containers
docker-compose -f docker-compose.dev.yml down -v

# Remove node_modules
find . -name "node_modules" -type d -prune -exec rm -rf '{}' +

# Remove build artifacts
find . -name "dist" -type d -prune -exec rm -rf '{}' +
find . -name "build" -type d -prune -exec rm -rf '{}' +

# Remove coverage reports
find . -name "coverage" -type d -prune -exec rm -rf '{}' +

# Remove logs
find . -name "*.log" -type f -delete

echo "✅ Project cleaned successfully!"
```

This comprehensive development workflow ensures efficient, high-quality development with proper testing, code quality checks, and automated processes for the BeaconWealth platform.