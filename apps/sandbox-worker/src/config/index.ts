import dotenv from 'dotenv';
import { ResourceLimits, SecuritySettings, SandboxConfig } from '@/types';

// Load environment variables
dotenv.config();

export interface Config {
  server: {
    port: number;
    host: string;
    nodeEnv: string;
  };
  security: {
    jwtSecret: string;
    sandboxSecret: string;
  };
  redis: {
    host: string;
    port: number;
    password?: string;
    db: number;
  };
  resourceLimits: ResourceLimits;
  securitySettings: SecuritySettings;
  backend: {
    apiUrl: string;
    apiKey: string;
  };
  logging: {
    level: string;
    file: string;
  };
  container: {
    memoryLimit: string;
    cpuLimit: string;
    timeout: string;
  };
}

const config: Config = {
  server: {
    port: parseInt(process.env.PORT || '3001', 10),
    host: process.env.HOST || 'localhost',
    nodeEnv: process.env.NODE_ENV || 'development',
  },
  security: {
    jwtSecret: process.env.JWT_SECRET || 'your-jwt-secret-here',
    sandboxSecret: process.env.SANDBOX_SECRET || 'your-sandbox-secret-here',
  },
  redis: {
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT || '6379', 10),
    password: process.env.REDIS_PASSWORD,
    db: parseInt(process.env.REDIS_DB || '0', 10),
  },
  resourceLimits: {
    maxExecutionTime: parseInt(process.env.MAX_EXECUTION_TIME || '30000', 10),
    maxMemoryUsage: parseInt(process.env.MAX_MEMORY_USAGE || '268435456', 10), // 256MB
    maxCpuUsage: parseFloat(process.env.MAX_CPU_USAGE || '0.5'),
    maxCodeLength: parseInt(process.env.MAX_CODE_LENGTH || '50000', 10),
    maxNestingLevel: parseInt(process.env.MAX_NESTING_LEVEL || '20', 10),
  },
  securitySettings: {
    enableStaticAnalysis: process.env.ENABLE_STATIC_ANALYSIS !== 'false',
    enableRuntimeMonitoring: process.env.ENABLE_RUNTIME_MONITORING !== 'false',
    enableNetworkIsolation: process.env.ENABLE_NETWORK_ISOLATION !== 'false',
    enableFileSystemRestrictions: process.env.ENABLE_FILESYSTEM_RESTRICTIONS !== 'false',
    logSecurityEvents: process.env.LOG_SECURITY_EVENTS !== 'false',
  },
  backend: {
    apiUrl: process.env.BACKEND_API_URL || 'http://localhost:3000',
    apiKey: process.env.BACKEND_API_KEY || 'your-backend-api-key',
  },
  logging: {
    level: process.env.LOG_LEVEL || 'info',
    file: process.env.LOG_FILE || 'logs/sandbox-worker.log',
  },
  container: {
    memoryLimit: process.env.CONTAINER_MEMORY_LIMIT || '256m',
    cpuLimit: process.env.CONTAINER_CPU_LIMIT || '0.5',
    timeout: process.env.CONTAINER_TIMEOUT || '30s',
  },
};

// Validation
function validateConfig(): void {
  const errors: string[] = [];

  if (config.server.port < 1 || config.server.port > 65535) {
    errors.push('Invalid server port');
  }

  if (config.resourceLimits.maxExecutionTime < 1000) {
    errors.push('Max execution time must be at least 1000ms');
  }

  if (config.resourceLimits.maxMemoryUsage < 1024 * 1024) {
    errors.push('Max memory usage must be at least 1MB');
  }

  if (config.resourceLimits.maxCpuUsage <= 0 || config.resourceLimits.maxCpuUsage > 1) {
    errors.push('Max CPU usage must be between 0 and 1');
  }

  if (config.resourceLimits.maxCodeLength < 100) {
    errors.push('Max code length must be at least 100 characters');
  }

  if (config.resourceLimits.maxNestingLevel < 5) {
    errors.push('Max nesting level must be at least 5');
  }

  if (errors.length > 0) {
    throw new Error(`Configuration validation failed: ${errors.join(', ')}`);
  }
}

// Validate configuration on load
validateConfig();

export default config;

// Create sandbox configuration
export const createSandboxConfig = (): SandboxConfig => ({
  resourceLimits: config.resourceLimits,
  securitySettings: config.securitySettings,
  allowedModules: [
    // Safe built-in modules
    'Math',
    'Date',
    'JSON',
    'Array',
    'Object',
    'String',
    'Number',
    'Boolean',
    'RegExp',
    // Financial calculation libraries (safe subset)
    'FinancialUtils',
    'MarketData',
  ],
  blockedPatterns: [
    // Dangerous patterns from security architecture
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
    /window\./,
    // Additional security patterns
    /__proto__/,
    /constructor/,
    /prototype/,
    /\.call\s*\(/,
    /\.apply\s*\(/,
    /\.bind\s*\(/,
  ],
});