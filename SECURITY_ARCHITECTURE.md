# BeaconWealth - Security Architecture & Sandbox Design

## Security Overview

### Defense in Depth Strategy
The BeaconWealth platform implements multiple layers of security to protect against various threats, with special emphasis on the Portfolio Lab code execution environment.

```
Security Layers
├── Network Security
│   ├── HTTPS/TLS Encryption
│   ├── CORS Configuration
│   ├── Rate Limiting
│   └── DDoS Protection
├── Application Security
│   ├── Input Validation & Sanitization
│   ├── Authentication & Authorization
│   ├── Session Management
│   └── CSRF Protection
├── Sandbox Security (Portfolio Lab)
│   ├── Container Isolation
│   ├── Resource Limits
│   ├── Network Restrictions
│   └── Code Analysis
├── Data Security
│   ├── Encryption at Rest
│   ├── Encryption in Transit
│   ├── Database Security
│   └── Backup Security
└── Infrastructure Security
    ├── Container Security
    ├── Host Security
    ├── Monitoring & Logging
    └── Incident Response
```

## Portfolio Lab Sandbox Architecture

### Multi-Layer Isolation Strategy

#### 1. Container-Based Isolation
```
Host System
├── Docker Engine
│   ├── Sandbox Container Pool
│   │   ├── Container 1 (User Session A)
│   │   ├── Container 2 (User Session B)
│   │   └── Container N (User Session N)
│   ├── Network Isolation
│   │   ├── Custom Bridge Network
│   │   ├── No Internet Access
│   │   └── Limited Host Communication
│   └── Resource Management
│       ├── CPU Limits
│       ├── Memory Limits
│       ├── Disk I/O Limits
│       └── Process Limits
```

#### 2. Sandbox Container Specification
```dockerfile
# Sandbox container configuration
FROM node:18-alpine

# Create non-root user
RUN addgroup -g 1001 -S sandbox && \
    adduser -S sandbox -u 1001 -G sandbox

# Install minimal required packages
RUN apk add --no-cache \
    dumb-init \
    su-exec

# Remove unnecessary packages and files
RUN apk del --purge \
    wget \
    curl \
    git \
    openssh

# Set resource limits
LABEL sandbox.cpu.limit="0.5"
LABEL sandbox.memory.limit="256m"
LABEL sandbox.disk.limit="100m"
LABEL sandbox.time.limit="30s"

# Security configurations
RUN echo 'sandbox:!:18000:0:99999:7:::' >> /etc/shadow
RUN chmod 000 /etc/shadow
RUN rm -rf /tmp/* /var/tmp/*

# Working directory
WORKDIR /sandbox
RUN chown sandbox:sandbox /sandbox

# Switch to non-root user
USER sandbox

# Entry point
ENTRYPOINT ["/usr/bin/dumb-init", "--"]
CMD ["node", "executor.js"]
```

### 3. Code Execution Security

#### JavaScript Execution Environment
```typescript
// Secure JavaScript execution using VM2
import { VM } from 'vm2';
import { EventEmitter } from 'events';

class SecureJavaScriptExecutor extends EventEmitter {
  private vm: VM;
  private executionTimeout: number = 30000; // 30 seconds
  private memoryLimit: number = 256 * 1024 * 1024; // 256MB

  constructor() {
    super();
    this.initializeVM();
  }

  private initializeVM(): void {
    this.vm = new VM({
      timeout: this.executionTimeout,
      sandbox: this.createSecureSandbox(),
      eval: false,
      wasm: false,
      fixAsync: true
    });
  }

  private createSecureSandbox(): any {
    return {
      // Safe built-ins
      console: this.createSecureConsole(),
      Math: Math,
      Date: Date,
      JSON: JSON,
      
      // Financial utilities (safe subset)
      FinancialUtils: this.createFinancialUtils(),
      
      // Market data access (controlled)
      MarketData: this.createMarketDataProxy(),
      
      // Prohibited globals
      require: undefined,
      process: undefined,
      global: undefined,
      Buffer: undefined,
      setTimeout: undefined,
      setInterval: undefined,
      setImmediate: undefined,
      clearTimeout: undefined,
      clearInterval: undefined,
      clearImmediate: undefined
    };
  }

  private createSecureConsole(): any {
    const logs: string[] = [];
    return {
      log: (...args: any[]) => {
        const message = args.map(arg => 
          typeof arg === 'object' ? JSON.stringify(arg) : String(arg)
        ).join(' ');
        logs.push(`[LOG] ${message}`);
        this.emit('console', { type: 'log', message });
      },
      error: (...args: any[]) => {
        const message = args.map(arg => String(arg)).join(' ');
        logs.push(`[ERROR] ${message}`);
        this.emit('console', { type: 'error', message });
      },
      warn: (...args: any[]) => {
        const message = args.map(arg => String(arg)).join(' ');
        logs.push(`[WARN] ${message}`);
        this.emit('console', { type: 'warn', message });
      },
      getLogs: () => [...logs]
    };
  }

  async executeCode(code: string): Promise<ExecutionResult> {
    try {
      // Pre-execution security checks
      await this.validateCode(code);
      
      // Execute with monitoring
      const startTime = Date.now();
      const result = await this.runWithMonitoring(code);
      const executionTime = Date.now() - startTime;
      
      return {
        success: true,
        result,
        executionTime,
        memoryUsage: this.getMemoryUsage(),
        logs: this.vm.sandbox.console.getLogs()
      };
    } catch (error) {
      return {
        success: false,
        error: this.sanitizeError(error),
        executionTime: 0,
        memoryUsage: 0,
        logs: []
      };
    }
  }

  private async validateCode(code: string): Promise<void> {
    // Static analysis for dangerous patterns
    const dangerousPatterns = [
      /require\s*\(/,
      /import\s+.*\s+from/,
      /process\./,
      /global\./,
      /Buffer\./,
      /fs\./,
      /child_process/,
      /eval\s*\(/,
      /Function\s*\(/,
      /setTimeout|setInterval/,
      /XMLHttpRequest/,
      /fetch\s*\(/,
      /WebSocket/,
      /localStorage|sessionStorage/,
      /document\./,
      /window\./
    ];

    for (const pattern of dangerousPatterns) {
      if (pattern.test(code)) {
        throw new SecurityError(`Prohibited code pattern detected: ${pattern.source}`);
      }
    }

    // Check code length
    if (code.length > 50000) { // 50KB limit
      throw new SecurityError('Code exceeds maximum length limit');
    }

    // Check for excessive nesting (potential DoS)
    const nestingLevel = this.calculateNestingLevel(code);
    if (nestingLevel > 20) {
      throw new SecurityError('Code nesting level too deep');
    }
  }

  private async runWithMonitoring(code: string): Promise<any> {
    return new Promise((resolve, reject) => {
      const memoryMonitor = setInterval(() => {
        const usage = this.getMemoryUsage();
        if (usage > this.memoryLimit) {
          clearInterval(memoryMonitor);
          reject(new SecurityError('Memory limit exceeded'));
        }
      }, 100);

      try {
        const result = this.vm.run(code);
        clearInterval(memoryMonitor);
        resolve(result);
      } catch (error) {
        clearInterval(memoryMonitor);
        reject(error);
      }
    });
  }
}
```

### 4. Network Security for Sandbox

#### Network Isolation Configuration
```yaml
# Docker Compose network configuration
version: '3.8'
services:
  sandbox-executor:
    build: ./sandbox
    networks:
      - sandbox-network
    cap_drop:
      - ALL
    cap_add:
      - SETUID
      - SETGID
    security_opt:
      - no-new-privileges:true
      - seccomp:unconfined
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
  sandbox-network:
    driver: bridge
    internal: true  # No external internet access
    ipam:
      config:
        - subnet: 172.20.0.0/16
```

#### Firewall Rules
```bash
# iptables rules for sandbox isolation
iptables -A INPUT -i docker0 -j DROP
iptables -A FORWARD -i docker0 -o eth0 -j DROP
iptables -A FORWARD -i eth0 -o docker0 -j DROP

# Allow only specific internal communication
iptables -A FORWARD -s 172.20.0.0/16 -d 172.20.0.1 -p tcp --dport 3000 -j ACCEPT
iptables -A FORWARD -s 172.20.0.1 -d 172.20.0.0/16 -p tcp --sport 3000 -j ACCEPT
```

## Application Security Framework

### 1. Authentication & Authorization

#### JWT Token Security
```typescript
// JWT configuration with security best practices
const jwtConfig = {
  accessToken: {
    secret: process.env.JWT_ACCESS_SECRET,
    expiresIn: '15m',
    algorithm: 'HS256',
    issuer: 'beaconwealth.com',
    audience: 'beaconwealth-app'
  },
  refreshToken: {
    secret: process.env.JWT_REFRESH_SECRET,
    expiresIn: '7d',
    algorithm: 'HS256',
    issuer: 'beaconwealth.com',
    audience: 'beaconwealth-app'
  }
};

// Token validation middleware
const validateToken = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const token = extractBearerToken(req.headers.authorization);
    if (!token) {
      return res.status(401).json({ error: 'Access token required' });
    }

    // Verify token signature and claims
    const payload = jwt.verify(token, jwtConfig.accessToken.secret, {
      algorithms: [jwtConfig.accessToken.algorithm],
      issuer: jwtConfig.accessToken.issuer,
      audience: jwtConfig.accessToken.audience
    });

    // Check token blacklist
    const isBlacklisted = await tokenBlacklistService.isBlacklisted(token);
    if (isBlacklisted) {
      return res.status(401).json({ error: 'Token has been revoked' });
    }

    // Attach user info to request
    req.user = payload;
    next();
  } catch (error) {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
};
```

#### Role-Based Access Control (RBAC)
```typescript
enum Permission {
  // User permissions
  USER_READ = 'user:read',
  USER_WRITE = 'user:write',
  USER_DELETE = 'user:delete',
  
  // Tutor permissions
  TUTOR_CHAT = 'tutor:chat',
  TUTOR_HISTORY = 'tutor:history',
  
  // Explorer permissions
  EXPLORER_SEARCH = 'explorer:search',
  EXPLORER_WATCHLIST = 'explorer:watchlist',
  
  // Simulator permissions
  SIMULATOR_CALCULATE = 'simulator:calculate',
  SIMULATOR_SAVE = 'simulator:save',
  
  // Portfolio Lab permissions
  PORTFOLIO_EXECUTE = 'portfolio:execute',
  PORTFOLIO_SAVE = 'portfolio:save',
  PORTFOLIO_TEMPLATE_CREATE = 'portfolio:template:create',
  
  // Quiz Arena permissions
  QUIZ_PLAY = 'quiz:play',
  QUIZ_CREATE_ROOM = 'quiz:create_room',
  QUIZ_MODERATE = 'quiz:moderate',
  
  // Admin permissions
  ADMIN_USERS = 'admin:users',
  ADMIN_CONTENT = 'admin:content',
  ADMIN_SYSTEM = 'admin:system'
}

enum Role {
  USER = 'user',
  PREMIUM = 'premium',
  MODERATOR = 'moderator',
  ADMIN = 'admin'
}

const rolePermissions: Record<Role, Permission[]> = {
  [Role.USER]: [
    Permission.USER_READ,
    Permission.USER_WRITE,
    Permission.TUTOR_CHAT,
    Permission.TUTOR_HISTORY,
    Permission.EXPLORER_SEARCH,
    Permission.EXPLORER_WATCHLIST,
    Permission.SIMULATOR_CALCULATE,
    Permission.SIMULATOR_SAVE,
    Permission.PORTFOLIO_EXECUTE,
    Permission.PORTFOLIO_SAVE,
    Permission.QUIZ_PLAY
  ],
  [Role.PREMIUM]: [
    ...rolePermissions[Role.USER],
    Permission.QUIZ_CREATE_ROOM,
    Permission.PORTFOLIO_TEMPLATE_CREATE
  ],
  [Role.MODERATOR]: [
    ...rolePermissions[Role.PREMIUM],
    Permission.QUIZ_MODERATE,
    Permission.ADMIN_CONTENT
  ],
  [Role.ADMIN]: [
    ...rolePermissions[Role.MODERATOR],
    Permission.USER_DELETE,
    Permission.ADMIN_USERS,
    Permission.ADMIN_SYSTEM
  ]
};
```

### 2. Input Validation & Sanitization

#### Request Validation Schema
```typescript
import Joi from 'joi';

// User registration validation
const registerSchema = Joi.object({
  email: Joi.string().email().max(255).required(),
  password: Joi.string().min(8).max(128).pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/).required(),
  firstName: Joi.string().min(1).max(100).pattern(/^[a-zA-Z\s'-]+$/).required(),
  lastName: Joi.string().min(1).max(100).pattern(/^[a-zA-Z\s'-]+$/).required()
});

// Code execution validation
const codeExecutionSchema = Joi.object({
  code: Joi.string().max(50000).required(),
  language: Joi.string().valid('javascript', 'python').required(),
  projectId: Joi.string().uuid().optional()
});

// Stock search validation
const stockSearchSchema = Joi.object({
  query: Joi.string().min(1).max(100).pattern(/^[a-zA-Z0-9\s\-\.]+$/).required(),
  limit: Joi.number().integer().min(1).max(50).default(20),
  offset: Joi.number().integer().min(0).default(0)
});

// Sanitization utilities
class InputSanitizer {
  static sanitizeString(input: string): string {
    return input
      .trim()
      .replace(/[<>]/g, '') // Remove potential HTML tags
      .replace(/javascript:/gi, '') // Remove javascript: protocol
      .replace(/on\w+=/gi, ''); // Remove event handlers
  }

  static sanitizeHtml(input: string): string {
    return DOMPurify.sanitize(input, {
      ALLOWED_TAGS: ['b', 'i', 'em', 'strong', 'p', 'br'],
      ALLOWED_ATTR: []
    });
  }

  static sanitizeCode(code: string): string {
    // Remove potentially dangerous imports/requires
    return code
      .replace(/require\s*\(['"`][^'"`]*['"`]\)/g, '')
      .replace(/import\s+.*\s+from\s+['"`][^'"`]*['"`]/g, '')
      .replace(/eval\s*\(/g, '')
      .replace(/Function\s*\(/g, '');
  }
}
```

### 3. Rate Limiting & DDoS Protection

#### Multi-Tier Rate Limiting
```typescript
import rateLimit from 'express-rate-limit';
import RedisStore from 'rate-limit-redis';

// Global rate limiting
const globalLimiter = rateLimit({
  store: new RedisStore({
    client: redisClient,
    prefix: 'rl:global:'
  }),
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 1000, // 1000 requests per window
  message: 'Too many requests from this IP',
  standardHeaders: true,
  legacyHeaders: false
});

// API-specific rate limiting
const apiLimiter = rateLimit({
  store: new RedisStore({
    client: redisClient,
    prefix: 'rl:api:'
  }),
  windowMs: 60 * 1000, // 1 minute
  max: 100, // 100 API calls per minute
  keyGenerator: (req) => `${req.ip}:${req.user?.id || 'anonymous'}`
});

// Code execution rate limiting (stricter)
const codeExecutionLimiter = rateLimit({
  store: new RedisStore({
    client: redisClient,
    prefix: 'rl:code:'
  }),
  windowMs: 60 * 1000, // 1 minute
  max: 10, // 10 code executions per minute
  keyGenerator: (req) => req.user?.id || req.ip,
  skipSuccessfulRequests: false
});

// AI chat rate limiting
const aiChatLimiter = rateLimit({
  store: new RedisStore({
    client: redisClient,
    prefix: 'rl:chat:'
  }),
  windowMs: 60 * 1000, // 1 minute
  max: 20, // 20 messages per minute
  keyGenerator: (req) => req.user?.id || req.ip
});
```

### 4. Security Headers & CORS

#### Security Headers Configuration
```typescript
import helmet from 'helmet';

const securityHeaders = helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
      fontSrc: ["'self'", "https://fonts.gstatic.com"],
      imgSrc: ["'self'", "data:", "https:"],
      scriptSrc: ["'self'"],
      connectSrc: ["'self'", "wss:", "https://api.beaconwealth.com"],
      frameSrc: ["'none'"],
      objectSrc: ["'none'"],
      baseUri: ["'self'"],
      formAction: ["'self'"],
      upgradeInsecureRequests: []
    }
  },
  crossOriginEmbedderPolicy: false,
  hsts: {
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true
  }
});

// CORS configuration
const corsOptions = {
  origin: (origin: string | undefined, callback: Function) => {
    const allowedOrigins = [
      'http://localhost:3000',
      'http://localhost:5173',
      'https://beaconwealth.com',
      'https://app.beaconwealth.com'
    ];
    
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  maxAge: 86400 // 24 hours
};
```

## Data Security

### 1. Encryption Strategy

#### Encryption at Rest
```typescript
// Database encryption configuration
const databaseConfig = {
  ssl: {
    require: true,
    rejectUnauthorized: true,
    ca: fs.readFileSync('ca-certificate.crt').toString(),
    key: fs.readFileSync('client-key.key').toString(),
    cert: fs.readFileSync('client-certificate.crt').toString()
  },
  // Enable transparent data encryption
  options: {
    encrypt: true,
    trustServerCertificate: false
  }
};

// Field-level encryption for sensitive data
class FieldEncryption {
  private static readonly algorithm = 'aes-256-gcm';
  private static readonly keyLength = 32;
  private static readonly ivLength = 16;
  private static readonly tagLength = 16;

  static encrypt(plaintext: string, key: Buffer): string {
    const iv = crypto.randomBytes(this.ivLength);
    const cipher = crypto.createCipher(this.algorithm, key, iv);
    
    let encrypted = cipher.update(plaintext, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    
    const tag = cipher.getAuthTag();
    
    return iv.toString('hex') + ':' + tag.toString('hex') + ':' + encrypted;
  }

  static decrypt(encryptedData: string, key: Buffer): string {
    const parts = encryptedData.split(':');
    const iv = Buffer.from(parts[0], 'hex');
    const tag = Buffer.from(parts[1], 'hex');
    const encrypted = parts[2];
    
    const decipher = crypto.createDecipher(this.algorithm, key, iv);
    decipher.setAuthTag(tag);
    
    let decrypted = decipher.update(encrypted, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    
    return decrypted;
  }
}
```

### 2. Secure Session Management

#### Session Security Configuration
```typescript
const sessionConfig = {
  store: new RedisStore({
    client: redisClient,
    prefix: 'sess:'
  }),
  secret: process.env.SESSION_SECRET,
  name: 'beaconwealth.sid',
  resave: false,
  saveUninitialized: false,
  rolling: true,
  cookie: {
    secure: process.env.NODE_ENV === 'production',
    httpOnly: true,
    maxAge: 24 * 60 * 60 * 1000, // 24 hours
    sameSite: 'strict'
  }
};
```

## Security Monitoring & Incident Response

### 1. Security Event Logging
```typescript
class SecurityLogger {
  static logAuthenticationAttempt(userId: string, success: boolean, ip: string, userAgent: string): void {
    logger.info('Authentication attempt', {
      event: 'auth_attempt',
      userId,
      success,
      ip,
      userAgent,
      timestamp: new Date().toISOString()
    });
  }

  static logCodeExecution(userId: string, code: string, result: ExecutionResult): void {
    logger.info('Code execution', {
      event: 'code_execution',
      userId,
      codeHash: crypto.createHash('sha256').update(code).digest('hex'),
      success: result.success,
      executionTime: result.executionTime,
      memoryUsage: result.memoryUsage,
      timestamp: new Date().toISOString()
    });
  }

  static logSecurityViolation(userId: string, violation: string, details: any): void {
    logger.warn('Security violation', {
      event: 'security_violation',
      userId,
      violation,
      details,
      timestamp: new Date().toISOString()
    });
  }
}
```

### 2. Intrusion Detection
```typescript
class IntrusionDetectionSystem {
  private static readonly suspiciousPatterns = [
    /union\s+select/i,
    /drop\s+table/i,
    /<script>/i,
    /javascript:/i,
    /eval\s*\(/i,
    /document\.cookie/i
  ];

  static analyzeRequest(req: Request): SecurityThreat[] {
    const threats: SecurityThreat[] = [];
    const requestData = JSON.stringify(req.body) + req.url + (req.headers['user-agent'] || '');

    for (const pattern of this.suspiciousPatterns) {
      if (pattern.test(requestData)) {
        threats.push({
          type: 'suspicious_pattern',
          pattern: pattern.source,
          severity: 'medium',
          timestamp: new Date()
        });
      }
    }

    return threats;
  }

  static async handleThreats(threats: SecurityThreat[], req: Request): Promise<void> {
    if (threats.length > 0) {
      SecurityLogger.logSecurityViolation(req.user?.id, 'intrusion_attempt', threats);
      
      // Implement automatic response
      if (threats.some(t => t.severity === 'high')) {
        await this.blockIP(req.ip);
      }
    }
  }

  private static async blockIP(ip: string): Promise<void> {
    await redisClient.setex(`blocked:${ip}`, 3600, '1'); // Block for 1 hour
  }
}
```

This comprehensive security architecture ensures that the BeaconWealth platform, especially the Portfolio Lab sandbox, operates with robust protection against various security threats while maintaining usability and performance.