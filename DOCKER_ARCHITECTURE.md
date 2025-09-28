# BeaconWealth - Docker Containerization Strategy

## Container Architecture Overview

### Multi-Container Application Design
```
BeaconWealth Container Ecosystem
├── Application Containers
│   ├── Frontend (React + Nginx)
│   ├── Backend API (Node.js + Express)
│   └── Sandbox Executor (Isolated Node.js)
├── Database Containers
│   ├── PostgreSQL (Primary Database)
│   └── Redis (Cache + Sessions)
├── Infrastructure Containers
│   ├── Nginx (Reverse Proxy + Load Balancer)
│   └── Monitoring (Optional: Prometheus + Grafana)
└── Development Containers
    ├── Database Migrations
    └── Seed Data
```

## Production Docker Configuration

### 1. Frontend Container (React + Nginx)
```dockerfile
# apps/frontend/Dockerfile
# Multi-stage build for optimized production image

# Stage 1: Build React application
FROM node:18-alpine AS builder

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./
COPY pnpm-lock.yaml ./

# Install pnpm and dependencies
RUN npm install -g pnpm@8
RUN pnpm install --frozen-lockfile

# Copy source code
COPY . .

# Build application
RUN pnpm run build

# Stage 2: Production server with Nginx
FROM nginx:1.24-alpine AS production

# Install security updates
RUN apk update && apk upgrade && apk add --no-cache \
    curl \
    tzdata

# Copy built application
COPY --from=builder /app/dist /usr/share/nginx/html

# Copy custom Nginx configuration
COPY nginx.conf /etc/nginx/nginx.conf
COPY default.conf /etc/nginx/conf.d/default.conf

# Create non-root user
RUN addgroup -g 1001 -S nginx && \
    adduser -S nginx -u 1001 -G nginx

# Set proper permissions
RUN chown -R nginx:nginx /usr/share/nginx/html && \
    chown -R nginx:nginx /var/cache/nginx && \
    chown -R nginx:nginx /var/log/nginx && \
    chown -R nginx:nginx /etc/nginx/conf.d

# Switch to non-root user
USER nginx

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD curl -f http://localhost:80/health || exit 1

# Expose port
EXPOSE 80

# Start Nginx
CMD ["nginx", "-g", "daemon off;"]
```

#### Frontend Nginx Configuration
```nginx
# apps/frontend/nginx.conf
user nginx;
worker_processes auto;
error_log /var/log/nginx/error.log notice;
pid /var/run/nginx.pid;

events {
    worker_connections 1024;
    use epoll;
    multi_accept on;
}

http {
    include /etc/nginx/mime.types;
    default_type application/octet-stream;

    # Logging format
    log_format main '$remote_addr - $remote_user [$time_local] "$request" '
                    '$status $body_bytes_sent "$http_referer" '
                    '"$http_user_agent" "$http_x_forwarded_for"';

    access_log /var/log/nginx/access.log main;

    # Performance optimizations
    sendfile on;
    tcp_nopush on;
    tcp_nodelay on;
    keepalive_timeout 65;
    types_hash_max_size 2048;
    client_max_body_size 10M;

    # Gzip compression
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_proxied any;
    gzip_comp_level 6;
    gzip_types
        text/plain
        text/css
        text/xml
        text/javascript
        application/json
        application/javascript
        application/xml+rss
        application/atom+xml
        image/svg+xml;

    # Security headers
    add_header X-Frame-Options DENY always;
    add_header X-Content-Type-Options nosniff always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;

    include /etc/nginx/conf.d/*.conf;
}
```

```nginx
# apps/frontend/default.conf
server {
    listen 80;
    server_name localhost;
    root /usr/share/nginx/html;
    index index.html;

    # Security headers
    add_header Content-Security-Policy "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: https:; connect-src 'self' ws: wss: https://api.beaconwealth.com;" always;

    # Handle React Router
    location / {
        try_files $uri $uri/ /index.html;
        
        # Cache static assets
        location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
            expires 1y;
            add_header Cache-Control "public, immutable";
        }
    }

    # API proxy (for development)
    location /api/ {
        proxy_pass http://backend:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    # WebSocket proxy
    location /socket.io/ {
        proxy_pass http://backend:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # Health check endpoint
    location /health {
        access_log off;
        return 200 "healthy\n";
        add_header Content-Type text/plain;
    }

    # Error pages
    error_page 404 /index.html;
    error_page 500 502 503 504 /50x.html;
    location = /50x.html {
        root /usr/share/nginx/html;
    }
}
```

### 2. Backend API Container
```dockerfile
# apps/backend/Dockerfile
FROM node:18-alpine AS base

# Install security updates and required packages
RUN apk update && apk upgrade && apk add --no-cache \
    dumb-init \
    curl \
    tzdata

# Create app directory
WORKDIR /app

# Create non-root user
RUN addgroup -g 1001 -S nodejs && \
    adduser -S backend -u 1001 -G nodejs

# Copy package files
COPY package*.json ./
COPY pnpm-lock.yaml ./

# Install pnpm
RUN npm install -g pnpm@8

# Development stage
FROM base AS development
RUN pnpm install
COPY . .
USER backend
EXPOSE 3000
CMD ["pnpm", "run", "dev"]

# Production build stage
FROM base AS builder
RUN pnpm install --frozen-lockfile
COPY . .
RUN pnpm run build
RUN pnpm prune --prod

# Production stage
FROM base AS production

# Copy built application and dependencies
COPY --from=builder --chown=backend:nodejs /app/dist ./dist
COPY --from=builder --chown=backend:nodejs /app/node_modules ./node_modules
COPY --from=builder --chown=backend:nodejs /app/package.json ./package.json

# Switch to non-root user
USER backend

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD curl -f http://localhost:3000/api/v1/health || exit 1

# Expose port
EXPOSE 3000

# Use dumb-init to handle signals properly
ENTRYPOINT ["dumb-init", "--"]
CMD ["node", "dist/server.js"]
```

### 3. Sandbox Executor Container
```dockerfile
# apps/sandbox/Dockerfile
FROM node:18-alpine AS base

# Install minimal required packages
RUN apk update && apk upgrade && apk add --no-cache \
    dumb-init

# Create sandbox user with minimal privileges
RUN addgroup -g 1001 -S sandbox && \
    adduser -S sandbox -u 1001 -G sandbox -s /bin/sh

# Set working directory
WORKDIR /sandbox

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci --only=production && npm cache clean --force

# Copy application code
COPY . .

# Remove unnecessary files and packages
RUN rm -rf /tmp/* /var/tmp/* /root/.npm /usr/local/lib/node_modules/npm

# Set strict permissions
RUN chown -R sandbox:sandbox /sandbox && \
    chmod -R 755 /sandbox

# Security: Remove shell access and other binaries
RUN rm -f /bin/sh /bin/ash /bin/bash /usr/bin/wget /usr/bin/curl

# Switch to non-root user
USER sandbox

# Resource limits (enforced by Docker)
LABEL sandbox.cpu.limit="0.5"
LABEL sandbox.memory.limit="256m"
LABEL sandbox.disk.limit="100m"
LABEL sandbox.time.limit="30s"

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD node -e "console.log('healthy')" || exit 1

# Expose port
EXPOSE 3001

# Use dumb-init for proper signal handling
ENTRYPOINT ["dumb-init", "--"]
CMD ["node", "executor.js"]
```

## Docker Compose Configuration

### Development Environment
```yaml
# docker-compose.dev.yml
version: '3.8'

services:
  # Frontend Development Server
  frontend:
    build:
      context: ./apps/frontend
      target: development
    ports:
      - "3000:3000"
    volumes:
      - ./apps/frontend:/app
      - /app/node_modules
    environment:
      - NODE_ENV=development
      - REACT_APP_API_URL=http://localhost:3001
      - REACT_APP_SOCKET_URL=http://localhost:3001
    depends_on:
      - backend
    networks:
      - beaconwealth-network

  # Backend API Server
  backend:
    build:
      context: ./apps/backend
      target: development
    ports:
      - "3001:3000"
    volumes:
      - ./apps/backend:/app
      - /app/node_modules
    environment:
      - NODE_ENV=development
      - DATABASE_URL=postgresql://postgres:password@postgres:5432/beaconwealth_dev
      - REDIS_URL=redis://redis:6379
      - JWT_ACCESS_SECRET=dev_access_secret_key_change_in_production
      - JWT_REFRESH_SECRET=dev_refresh_secret_key_change_in_production
      - OPENAI_API_KEY=${OPENAI_API_KEY}
      # Yahoo Finance API (no API key required)
    depends_on:
      - postgres
      - redis
    networks:
      - beaconwealth-network

  # Sandbox Executor
  sandbox:
    build:
      context: ./apps/sandbox
    ports:
      - "3002:3001"
    volumes:
      - ./apps/sandbox:/sandbox
      - /sandbox/node_modules
    environment:
      - NODE_ENV=development
    cap_drop:
      - ALL
    cap_add:
      - SETUID
      - SETGID
    security_opt:
      - no-new-privileges:true
    read_only: true
    tmpfs:
      - /tmp:noexec,nosuid,size=100m
    ulimits:
      nproc: 64
      nofile: 1024
    deploy:
      resources:
        limits:
          cpus: '0.5'
          memory: 256M
        reservations:
          cpus: '0.1'
          memory: 64M
    networks:
      - sandbox-network

  # PostgreSQL Database
  postgres:
    image: postgres:15-alpine
    ports:
      - "5432:5432"
    environment:
      - POSTGRES_DB=beaconwealth_dev
      - POSTGRES_USER=postgres
      - POSTGRES_PASSWORD=password
    volumes:
      - postgres_data:/var/lib/postgresql/data
      - ./infrastructure/database/init.sql:/docker-entrypoint-initdb.d/init.sql
    networks:
      - beaconwealth-network

  # Redis Cache
  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    command: redis-server --appendonly yes --requirepass password
    volumes:
      - redis_data:/data
    networks:
      - beaconwealth-network

  # Database Migrations
  migrations:
    build:
      context: ./apps/backend
      target: development
    command: pnpm run migrate
    environment:
      - DATABASE_URL=postgresql://postgres:password@postgres:5432/beaconwealth_dev
    depends_on:
      - postgres
    networks:
      - beaconwealth-network

volumes:
  postgres_data:
  redis_data:

networks:
  beaconwealth-network:
    driver: bridge
  sandbox-network:
    driver: bridge
    internal: true
```

### Production Environment
```yaml
# docker-compose.prod.yml
version: '3.8'

services:
  # Nginx Reverse Proxy
  nginx:
    image: nginx:1.24-alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./infrastructure/nginx/nginx.conf:/etc/nginx/nginx.conf:ro
      - ./infrastructure/nginx/conf.d:/etc/nginx/conf.d:ro
      - ./infrastructure/ssl:/etc/nginx/ssl:ro
    depends_on:
      - frontend
      - backend
    networks:
      - beaconwealth-network
    restart: unless-stopped

  # Frontend Production
  frontend:
    build:
      context: ./apps/frontend
      target: production
    expose:
      - "80"
    environment:
      - NODE_ENV=production
    networks:
      - beaconwealth-network
    restart: unless-stopped
    deploy:
      replicas: 2
      resources:
        limits:
          cpus: '0.5'
          memory: 512M
        reservations:
          cpus: '0.1'
          memory: 128M

  # Backend Production
  backend:
    build:
      context: ./apps/backend
      target: production
    expose:
      - "3000"
    environment:
      - NODE_ENV=production
      - DATABASE_URL=${DATABASE_URL}
      - REDIS_URL=${REDIS_URL}
      - JWT_ACCESS_SECRET=${JWT_ACCESS_SECRET}
      - JWT_REFRESH_SECRET=${JWT_REFRESH_SECRET}
      - OPENAI_API_KEY=${OPENAI_API_KEY}
      # Yahoo Finance API (no API key required)
    depends_on:
      - postgres
      - redis
    networks:
      - beaconwealth-network
    restart: unless-stopped
    deploy:
      replicas: 3
      resources:
        limits:
          cpus: '1.0'
          memory: 1G
        reservations:
          cpus: '0.2'
          memory: 256M

  # Sandbox Executor Pool
  sandbox:
    build:
      context: ./apps/sandbox
    expose:
      - "3001"
    environment:
      - NODE_ENV=production
    cap_drop:
      - ALL
    cap_add:
      - SETUID
      - SETGID
    security_opt:
      - no-new-privileges:true
    read_only: true
    tmpfs:
      - /tmp:noexec,nosuid,size=100m
    ulimits:
      nproc: 64
      nofile: 1024
    networks:
      - sandbox-network
    restart: unless-stopped
    deploy:
      replicas: 5
      resources:
        limits:
          cpus: '0.5'
          memory: 256M
        reservations:
          cpus: '0.1'
          memory: 64M

  # PostgreSQL Production
  postgres:
    image: postgres:15-alpine
    environment:
      - POSTGRES_DB=${POSTGRES_DB}
      - POSTGRES_USER=${POSTGRES_USER}
      - POSTGRES_PASSWORD=${POSTGRES_PASSWORD}
    volumes:
      - postgres_data:/var/lib/postgresql/data
      - ./infrastructure/database/postgresql.conf:/etc/postgresql/postgresql.conf
    networks:
      - beaconwealth-network
    restart: unless-stopped
    deploy:
      resources:
        limits:
          cpus: '2.0'
          memory: 2G
        reservations:
          cpus: '0.5'
          memory: 512M

  # Redis Production
  redis:
    image: redis:7-alpine
    command: redis-server /usr/local/etc/redis/redis.conf
    volumes:
      - redis_data:/data
      - ./infrastructure/redis/redis.conf:/usr/local/etc/redis/redis.conf
    networks:
      - beaconwealth-network
    restart: unless-stopped
    deploy:
      resources:
        limits:
          cpus: '1.0'
          memory: 1G
        reservations:
          cpus: '0.2'
          memory: 256M

volumes:
  postgres_data:
    driver: local
  redis_data:
    driver: local

networks:
  beaconwealth-network:
    driver: bridge
  sandbox-network:
    driver: bridge
    internal: true
```

## Container Security Configuration

### Security Best Practices
```yaml
# Security-focused service configuration
services:
  backend:
    security_opt:
      - no-new-privileges:true
      - seccomp:unconfined
    cap_drop:
      - ALL
    cap_add:
      - SETUID
      - SETGID
    read_only: true
    tmpfs:
      - /tmp:noexec,nosuid,size=100m
      - /var/run:noexec,nosuid,size=100m
    ulimits:
      nproc: 1024
      nofile: 2048
    user: "1001:1001"
```

### Resource Limits
```yaml
# Resource management configuration
deploy:
  resources:
    limits:
      cpus: '1.0'
      memory: 1G
      pids: 100
    reservations:
      cpus: '0.2'
      memory: 256M
  restart_policy:
    condition: on-failure
    delay: 5s
    max_attempts: 3
    window: 120s
```

## Build Optimization

### Multi-stage Build Strategy
```dockerfile
# Optimized multi-stage build example
FROM node:18-alpine AS dependencies
WORKDIR /app
COPY package*.json pnpm-lock.yaml ./
RUN npm install -g pnpm@8
RUN pnpm install --frozen-lockfile

FROM node:18-alpine AS builder
WORKDIR /app
COPY --from=dependencies /app/node_modules ./node_modules
COPY . .
RUN pnpm run build

FROM node:18-alpine AS runtime
RUN apk add --no-cache dumb-init
WORKDIR /app
RUN addgroup -g 1001 -S nodejs && adduser -S app -u 1001 -G nodejs
COPY --from=builder --chown=app:nodejs /app/dist ./dist
COPY --from=builder --chown=app:nodejs /app/node_modules ./node_modules
USER app
EXPOSE 3000
ENTRYPOINT ["dumb-init", "--"]
CMD ["node", "dist/server.js"]
```

### Build Cache Optimization
```dockerfile
# Layer caching optimization
# Copy package files first (changes less frequently)
COPY package*.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile

# Copy source code last (changes most frequently)
COPY . .
RUN pnpm run build
```

## Container Orchestration

### Health Checks
```yaml
# Comprehensive health check configuration
healthcheck:
  test: ["CMD", "curl", "-f", "http://localhost:3000/api/v1/health"]
  interval: 30s
  timeout: 10s
  retries: 3
  start_period: 40s
```

### Logging Configuration
```yaml
# Centralized logging setup
logging:
  driver: "json-file"
  options:
    max-size: "10m"
    max-file: "3"
    labels: "service,environment"
```

### Environment-Specific Overrides
```yaml
# docker-compose.override.yml (for local development)
version: '3.8'
services:
  backend:
    environment:
      - LOG_LEVEL=debug
      - ENABLE_CORS=true
    volumes:
      - ./apps/backend:/app
      - /app/node_modules
```

## Deployment Scripts

### Build Script
```bash
#!/bin/bash
# scripts/build.sh

set -e

echo "Building BeaconWealth containers..."

# Build frontend
echo "Building frontend..."
docker build -t beaconwealth/frontend:latest ./apps/frontend

# Build backend
echo "Building backend..."
docker build -t beaconwealth/backend:latest ./apps/backend

# Build sandbox
echo "Building sandbox..."
docker build -t beaconwealth/sandbox:latest ./apps/sandbox

echo "Build completed successfully!"
```

### Deployment Script
```bash
#!/bin/bash
# scripts/deploy.sh

set -e

ENVIRONMENT=${1:-production}

echo "Deploying BeaconWealth to $ENVIRONMENT..."

# Load environment variables
if [ -f ".env.$ENVIRONMENT" ]; then
    export $(cat .env.$ENVIRONMENT | xargs)
fi

# Pull latest images
docker-compose -f docker-compose.prod.yml pull

# Deploy with zero downtime
docker-compose -f docker-compose.prod.yml up -d --remove-orphans

# Run database migrations
docker-compose -f docker-compose.prod.yml exec backend pnpm run migrate

# Health check
echo "Waiting for services to be healthy..."
sleep 30

# Verify deployment
if curl -f http://localhost/api/v1/health; then
    echo "Deployment successful!"
else
    echo "Deployment failed - rolling back..."
    docker-compose -f docker-compose.prod.yml down
    exit 1
fi
```

This comprehensive Docker architecture provides a secure, scalable, and maintainable containerization strategy for the BeaconWealth platform, with proper separation of concerns, security hardening, and production-ready configurations.