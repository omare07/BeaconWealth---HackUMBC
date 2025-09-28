import { VM } from 'vm2';
import { EventEmitter } from 'events';
import crypto from 'crypto';
import {
  ExecutionRequest,
  ExecutionResult,
  LogEntry,
  SecurityEvent,
  SecurityError,
  ResourceLimitError,
  ExecutionTimeoutError,
  SandboxConfig
} from '@/types';
import { SecurityLogger } from '@/utils/logger';
import config from '@/config';

export class JavaScriptExecutor extends EventEmitter {
  private vm: VM | null = null;
  private executionTimeout: number;
  private memoryLimit: number;
  private sandboxConfig: SandboxConfig;
  private logs: LogEntry[] = [];
  private securityEvents: SecurityEvent[] = [];
  private startTime: number = 0;
  private memoryMonitor: NodeJS.Timeout | null = null;

  constructor(sandboxConfig: SandboxConfig) {
    super();
    this.sandboxConfig = sandboxConfig;
    this.executionTimeout = sandboxConfig.resourceLimits.maxExecutionTime;
    this.memoryLimit = sandboxConfig.resourceLimits.maxMemoryUsage;
  }

  async executeCode(request: ExecutionRequest): Promise<ExecutionResult> {
    const startTime = Date.now();
    this.startTime = startTime;
    this.logs = [];
    this.securityEvents = [];

    try {
      // Pre-execution security checks
      await this.validateCode(request.code, request.userId);
      
      // Initialize VM with secure sandbox
      this.initializeVM();
      
      // Execute with monitoring
      const result = await this.runWithMonitoring(request.code, request.userId);
      const executionTime = Date.now() - startTime;
      
      // Get resource usage
      const memoryUsage = await this.getMemoryUsage();
      const cpuUsage = await this.getCpuUsage();

      // Log successful execution
      SecurityLogger.logCodeExecution(
        request.userId,
        crypto.createHash('sha256').update(request.code).digest('hex'),
        'javascript',
        true,
        executionTime,
        memoryUsage
      );

      return {
        id: request.id,
        success: true,
        result,
        executionTime,
        memoryUsage,
        cpuUsage,
        logs: [...this.logs],
        securityEvents: [...this.securityEvents],
        timestamp: new Date()
      };
    } catch (error) {
      const executionTime = Date.now() - startTime;
      const memoryUsage = await this.getMemoryUsage();
      const cpuUsage = await this.getCpuUsage();

      // Log failed execution
      SecurityLogger.logCodeExecution(
        request.userId,
        crypto.createHash('sha256').update(request.code).digest('hex'),
        'javascript',
        false,
        executionTime,
        memoryUsage
      );

      return {
        id: request.id,
        success: false,
        error: this.sanitizeError(error),
        executionTime,
        memoryUsage,
        cpuUsage,
        logs: [...this.logs],
        securityEvents: [...this.securityEvents],
        timestamp: new Date()
      };
    } finally {
      this.cleanup();
    }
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
      Array: Array,
      Object: Object,
      String: String,
      Number: Number,
      Boolean: Boolean,
      RegExp: RegExp,
      
      // Financial utilities (safe subset)
      FinancialUtils: this.createFinancialUtils(),
      
      // Market data access (controlled)
      MarketData: this.createMarketDataProxy(),
      
      // Prohibited globals (explicitly undefined)
      require: undefined,
      process: undefined,
      global: undefined,
      Buffer: undefined,
      setTimeout: undefined,
      setInterval: undefined,
      setImmediate: undefined,
      clearTimeout: undefined,
      clearInterval: undefined,
      clearImmediate: undefined,
      fetch: undefined,
      XMLHttpRequest: undefined,
      WebSocket: undefined,
      localStorage: undefined,
      sessionStorage: undefined,
      document: undefined,
      window: undefined,
      __proto__: undefined,
      constructor: undefined,
      prototype: undefined
    };
  }

  private createSecureConsole(): any {
    return {
      log: (...args: any[]) => {
        const message = args.map(arg => 
          typeof arg === 'object' ? JSON.stringify(arg) : String(arg)
        ).join(' ');
        this.logs.push({
          type: 'log',
          message,
          timestamp: new Date()
        });
        this.emit('console', { type: 'log', message });
      },
      error: (...args: any[]) => {
        const message = args.map(arg => String(arg)).join(' ');
        this.logs.push({
          type: 'error',
          message,
          timestamp: new Date()
        });
        this.emit('console', { type: 'error', message });
      },
      warn: (...args: any[]) => {
        const message = args.map(arg => String(arg)).join(' ');
        this.logs.push({
          type: 'warn',
          message,
          timestamp: new Date()
        });
        this.emit('console', { type: 'warn', message });
      },
      info: (...args: any[]) => {
        const message = args.map(arg => String(arg)).join(' ');
        this.logs.push({
          type: 'info',
          message,
          timestamp: new Date()
        });
        this.emit('console', { type: 'info', message });
      }
    };
  }

  private createFinancialUtils(): any {
    return {
      // Safe financial calculation functions
      calculateReturn: (initial: number, final: number): number => {
        if (typeof initial !== 'number' || typeof final !== 'number') {
          throw new Error('Invalid input: expected numbers');
        }
        if (initial <= 0) {
          throw new Error('Initial value must be positive');
        }
        return (final - initial) / initial;
      },
      
      calculateCompoundReturn: (rate: number, periods: number): number => {
        if (typeof rate !== 'number' || typeof periods !== 'number') {
          throw new Error('Invalid input: expected numbers');
        }
        if (periods < 0) {
          throw new Error('Periods must be non-negative');
        }
        return Math.pow(1 + rate, periods) - 1;
      },
      
      calculateSharpeRatio: (returns: number[], riskFreeRate: number = 0): number => {
        if (!Array.isArray(returns) || returns.length === 0) {
          throw new Error('Returns must be a non-empty array');
        }
        if (typeof riskFreeRate !== 'number') {
          throw new Error('Risk-free rate must be a number');
        }
        
        const mean = returns.reduce((sum, r) => sum + r, 0) / returns.length;
        const variance = returns.reduce((sum, r) => sum + Math.pow(r - mean, 2), 0) / returns.length;
        const stdDev = Math.sqrt(variance);
        
        if (stdDev === 0) return 0;
        return (mean - riskFreeRate) / stdDev;
      },
      
      calculateVolatility: (returns: number[]): number => {
        if (!Array.isArray(returns) || returns.length === 0) {
          throw new Error('Returns must be a non-empty array');
        }
        
        const mean = returns.reduce((sum, r) => sum + r, 0) / returns.length;
        const variance = returns.reduce((sum, r) => sum + Math.pow(r - mean, 2), 0) / returns.length;
        return Math.sqrt(variance);
      }
    };
  }

  private createMarketDataProxy(): any {
    // Mock market data for demo purposes
    const mockData = {
      'AAPL': { price: 150.25, change: 2.15, volume: 1000000 },
      'GOOGL': { price: 2800.50, change: -15.30, volume: 500000 },
      'MSFT': { price: 300.75, change: 5.25, volume: 800000 },
      'TSLA': { price: 250.00, change: -8.50, volume: 1200000 },
      'AMZN': { price: 3200.00, change: 25.75, volume: 600000 }
    };

    return {
      getPrice: (symbol: string) => {
        if (typeof symbol !== 'string') {
          throw new Error('Symbol must be a string');
        }
        const data = mockData[symbol.toUpperCase() as keyof typeof mockData];
        return data ? data.price : null;
      },
      
      getData: (symbol: string) => {
        if (typeof symbol !== 'string') {
          throw new Error('Symbol must be a string');
        }
        const data = mockData[symbol.toUpperCase() as keyof typeof mockData];
        return data ? { ...data } : null;
      },
      
      getMultiple: (symbols: string[]) => {
        if (!Array.isArray(symbols)) {
          throw new Error('Symbols must be an array');
        }
        if (symbols.length > 10) {
          throw new Error('Maximum 10 symbols allowed');
        }
        
        const result: any = {};
        symbols.forEach(symbol => {
          if (typeof symbol === 'string') {
            const data = mockData[symbol.toUpperCase() as keyof typeof mockData];
            if (data) {
              result[symbol.toUpperCase()] = { ...data };
            }
          }
        });
        return result;
      }
    };
  }

  private async validateCode(code: string, userId: string): Promise<void> {
    // Check code length
    if (code.length > this.sandboxConfig.resourceLimits.maxCodeLength) {
      const event: SecurityEvent = {
        type: 'security_violation',
        severity: 'medium',
        description: 'Code exceeds maximum length limit',
        timestamp: new Date(),
        userId
      };
      this.securityEvents.push(event);
      SecurityLogger.logSecurityEvent(event);
      throw new SecurityError('Code exceeds maximum length limit', 'code_length');
    }

    // Check for dangerous patterns
    for (const pattern of this.sandboxConfig.blockedPatterns) {
      if (pattern.test(code)) {
        const event: SecurityEvent = {
          type: 'suspicious_pattern',
          severity: 'high',
          description: `Prohibited code pattern detected: ${pattern.source}`,
          pattern: pattern.source,
          timestamp: new Date(),
          userId,
          code: code.substring(0, 100) + '...' // Log first 100 chars only
        };
        this.securityEvents.push(event);
        SecurityLogger.logSecurityEvent(event);
        throw new SecurityError(`Prohibited code pattern detected: ${pattern.source}`, 'dangerous_pattern', 'high');
      }
    }

    // Check nesting level
    const nestingLevel = this.calculateNestingLevel(code);
    if (nestingLevel > this.sandboxConfig.resourceLimits.maxNestingLevel) {
      const event: SecurityEvent = {
        type: 'security_violation',
        severity: 'medium',
        description: 'Code nesting level too deep',
        timestamp: new Date(),
        userId
      };
      this.securityEvents.push(event);
      SecurityLogger.logSecurityEvent(event);
      throw new SecurityError('Code nesting level too deep', 'nesting_level');
    }
  }

  private calculateNestingLevel(code: string): number {
    let maxLevel = 0;
    let currentLevel = 0;
    
    for (const char of code) {
      if (char === '{' || char === '(' || char === '[') {
        currentLevel++;
        maxLevel = Math.max(maxLevel, currentLevel);
      } else if (char === '}' || char === ')' || char === ']') {
        currentLevel--;
      }
    }
    
    return maxLevel;
  }

  private async runWithMonitoring(code: string, userId: string): Promise<any> {
    return new Promise((resolve, reject) => {
      // Start memory monitoring
      this.memoryMonitor = setInterval(async () => {
        try {
          const usage = await this.getMemoryUsage();
          if (usage > this.memoryLimit) {
            this.cleanup();
            const event: SecurityEvent = {
              type: 'memory_limit',
              severity: 'high',
              description: `Memory limit exceeded: ${usage} > ${this.memoryLimit}`,
              timestamp: new Date(),
              userId
            };
            this.securityEvents.push(event);
            SecurityLogger.logSecurityEvent(event);
            reject(new ResourceLimitError('Memory limit exceeded', 'memory', this.memoryLimit, usage));
          }
        } catch (error) {
          // Memory monitoring error, continue execution
        }
      }, 100);

      // Set execution timeout
      const timeoutId = setTimeout(() => {
        this.cleanup();
        const actualTime = Date.now() - this.startTime;
        const event: SecurityEvent = {
          type: 'timeout',
          severity: 'medium',
          description: `Execution timeout: ${actualTime}ms > ${this.executionTimeout}ms`,
          timestamp: new Date(),
          userId
        };
        this.securityEvents.push(event);
        SecurityLogger.logSecurityEvent(event);
        reject(new ExecutionTimeoutError('Execution timeout', this.executionTimeout));
      }, this.executionTimeout);

      try {
        if (!this.vm) {
          throw new Error('VM not initialized');
        }
        
        const result = this.vm.run(code);
        clearTimeout(timeoutId);
        this.cleanup();
        resolve(result);
      } catch (error) {
        clearTimeout(timeoutId);
        this.cleanup();
        reject(error);
      }
    });
  }

  private async getMemoryUsage(): Promise<number> {
    try {
      // Use process.memoryUsage() as fallback since pidusage might not be available
      const usage = process.memoryUsage();
      return usage.heapUsed;
    } catch (error) {
      return 0;
    }
  }

  private async getCpuUsage(): Promise<number> {
    try {
      // Simple CPU usage estimation based on process.cpuUsage()
      const usage = process.cpuUsage();
      return (usage.user + usage.system) / 1000000; // Convert microseconds to seconds
    } catch (error) {
      return 0;
    }
  }

  private sanitizeError(error: any): string {
    if (error instanceof SecurityError) {
      return `Security Error: ${error.message}`;
    }
    if (error instanceof ResourceLimitError) {
      return `Resource Limit Error: ${error.message}`;
    }
    if (error instanceof ExecutionTimeoutError) {
      return `Timeout Error: ${error.message}`;
    }
    if (error instanceof Error) {
      // Remove potentially sensitive information from stack traces
      return error.message.replace(/\/[^\s]+/g, '[PATH]');
    }
    return String(error);
  }

  private cleanup(): void {
    if (this.memoryMonitor) {
      clearInterval(this.memoryMonitor);
      this.memoryMonitor = null;
    }
    
    if (this.vm) {
      try {
        // VM2 doesn't have an explicit cleanup method, but we can null the reference
        this.vm = null;
      } catch (error) {
        // Ignore cleanup errors
      }
    }
  }
}