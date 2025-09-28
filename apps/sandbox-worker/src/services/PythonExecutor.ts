import { spawn, ChildProcess } from 'child_process';
import { EventEmitter } from 'events';
import crypto from 'crypto';
import fs from 'fs/promises';
import path from 'path';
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

export class PythonExecutor extends EventEmitter {
  private sandboxConfig: SandboxConfig;
  private logs: LogEntry[] = [];
  private securityEvents: SecurityEvent[] = [];
  private tempDir: string;

  constructor(sandboxConfig: SandboxConfig) {
    super();
    this.sandboxConfig = sandboxConfig;
    this.tempDir = '/tmp/sandbox';
  }

  async executeCode(request: ExecutionRequest): Promise<ExecutionResult> {
    const startTime = Date.now();
    this.logs = [];
    this.securityEvents = [];

    try {
      // Pre-execution security checks
      await this.validateCode(request.code, request.userId);
      
      // Create secure execution environment
      const tempFile = await this.createTempFile(request.code);
      
      // Execute with monitoring
      const result = await this.runWithMonitoring(tempFile, request.userId);
      const executionTime = Date.now() - startTime;
      
      // Get resource usage
      const memoryUsage = this.getMemoryUsage();
      const cpuUsage = this.getCpuUsage();

      // Cleanup temp file
      await this.cleanup(tempFile);

      // Log successful execution
      SecurityLogger.logCodeExecution(
        request.userId,
        crypto.createHash('sha256').update(request.code).digest('hex'),
        'python',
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
      const memoryUsage = this.getMemoryUsage();
      const cpuUsage = this.getCpuUsage();

      // Log failed execution
      SecurityLogger.logCodeExecution(
        request.userId,
        crypto.createHash('sha256').update(request.code).digest('hex'),
        'python',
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
    }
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

    // Python-specific dangerous patterns
    const pythonDangerousPatterns = [
      /import\s+os/,
      /import\s+sys/,
      /import\s+subprocess/,
      /import\s+socket/,
      /import\s+urllib/,
      /import\s+requests/,
      /import\s+http/,
      /import\s+ftplib/,
      /import\s+smtplib/,
      /import\s+pickle/,
      /import\s+marshal/,
      /import\s+ctypes/,
      /import\s+threading/,
      /import\s+multiprocessing/,
      /from\s+os\s+import/,
      /from\s+sys\s+import/,
      /from\s+subprocess\s+import/,
      /exec\s*\(/,
      /eval\s*\(/,
      /compile\s*\(/,
      /__import__\s*\(/,
      /open\s*\(/,
      /file\s*\(/,
      /input\s*\(/,
      /raw_input\s*\(/,
      /globals\s*\(/,
      /locals\s*\(/,
      /vars\s*\(/,
      /dir\s*\(/,
      /getattr\s*\(/,
      /setattr\s*\(/,
      /delattr\s*\(/,
      /hasattr\s*\(/
    ];

    // Check for dangerous patterns
    for (const pattern of pythonDangerousPatterns) {
      if (pattern.test(code)) {
        const event: SecurityEvent = {
          type: 'suspicious_pattern',
          severity: 'high',
          description: `Prohibited Python pattern detected: ${pattern.source}`,
          pattern: pattern.source,
          timestamp: new Date(),
          userId,
          code: code.substring(0, 100) + '...'
        };
        this.securityEvents.push(event);
        SecurityLogger.logSecurityEvent(event);
        throw new SecurityError(`Prohibited Python pattern detected: ${pattern.source}`, 'dangerous_pattern', 'high');
      }
    }

    // Check for general dangerous patterns from config
    for (const pattern of this.sandboxConfig.blockedPatterns) {
      if (pattern.test(code)) {
        const event: SecurityEvent = {
          type: 'suspicious_pattern',
          severity: 'high',
          description: `Prohibited code pattern detected: ${pattern.source}`,
          pattern: pattern.source,
          timestamp: new Date(),
          userId,
          code: code.substring(0, 100) + '...'
        };
        this.securityEvents.push(event);
        SecurityLogger.logSecurityEvent(event);
        throw new SecurityError(`Prohibited code pattern detected: ${pattern.source}`, 'dangerous_pattern', 'high');
      }
    }
  }

  private async createTempFile(code: string): Promise<string> {
    // Ensure temp directory exists
    try {
      await fs.mkdir(this.tempDir, { recursive: true, mode: 0o700 });
    } catch (error) {
      // Directory might already exist
    }

    // Generate unique filename
    const filename = `sandbox_${Date.now()}_${Math.random().toString(36).substring(7)}.py`;
    const filepath = path.join(this.tempDir, filename);
    
    // Create secure wrapper with user code
    const secureWrapper = this.createSecurePythonWrapper(code);
    
    // Write to temp file with restricted permissions
    await fs.writeFile(filepath, secureWrapper, { mode: 0o600 });
    
    return filepath;
  }

  private createSecurePythonWrapper(userCode: string): string {
    return `#!/usr/bin/env python3
# Secure Python execution wrapper
import sys
import json
import traceback
from io import StringIO
import math
import statistics
import datetime
import decimal

# Redirect stdout to capture output
old_stdout = sys.stdout
sys.stdout = captured_output = StringIO()

# Financial utilities (safe subset)
class FinancialUtils:
    @staticmethod
    def calculate_return(initial, final):
        """Calculate simple return"""
        if not isinstance(initial, (int, float)) or not isinstance(final, (int, float)):
            raise ValueError("Invalid input: expected numbers")
        if initial <= 0:
            raise ValueError("Initial value must be positive")
        return (final - initial) / initial
    
    @staticmethod
    def calculate_compound_return(rate, periods):
        """Calculate compound return"""
        if not isinstance(rate, (int, float)) or not isinstance(periods, (int, float)):
            raise ValueError("Invalid input: expected numbers")
        if periods < 0:
            raise ValueError("Periods must be non-negative")
        return (1 + rate) ** periods - 1
    
    @staticmethod
    def calculate_sharpe_ratio(returns, risk_free_rate=0):
        """Calculate Sharpe ratio"""
        if not isinstance(returns, list) or len(returns) == 0:
            raise ValueError("Returns must be a non-empty list")
        if not isinstance(risk_free_rate, (int, float)):
            raise ValueError("Risk-free rate must be a number")
        
        mean_return = statistics.mean(returns)
        std_dev = statistics.stdev(returns) if len(returns) > 1 else 0
        
        if std_dev == 0:
            return 0
        return (mean_return - risk_free_rate) / std_dev
    
    @staticmethod
    def calculate_volatility(returns):
        """Calculate volatility (standard deviation)"""
        if not isinstance(returns, list) or len(returns) == 0:
            raise ValueError("Returns must be a non-empty list")
        return statistics.stdev(returns) if len(returns) > 1 else 0

# Mock market data
class MarketData:
    _mock_data = {
        'AAPL': {'price': 150.25, 'change': 2.15, 'volume': 1000000},
        'GOOGL': {'price': 2800.50, 'change': -15.30, 'volume': 500000},
        'MSFT': {'price': 300.75, 'change': 5.25, 'volume': 800000},
        'TSLA': {'price': 250.00, 'change': -8.50, 'volume': 1200000},
        'AMZN': {'price': 3200.00, 'change': 25.75, 'volume': 600000}
    }
    
    @staticmethod
    def get_price(symbol):
        """Get current price for symbol"""
        if not isinstance(symbol, str):
            raise ValueError("Symbol must be a string")
        data = MarketData._mock_data.get(symbol.upper())
        return data['price'] if data else None
    
    @staticmethod
    def get_data(symbol):
        """Get full data for symbol"""
        if not isinstance(symbol, str):
            raise ValueError("Symbol must be a string")
        data = MarketData._mock_data.get(symbol.upper())
        return data.copy() if data else None
    
    @staticmethod
    def get_multiple(symbols):
        """Get data for multiple symbols"""
        if not isinstance(symbols, list):
            raise ValueError("Symbols must be a list")
        if len(symbols) > 10:
            raise ValueError("Maximum 10 symbols allowed")
        
        result = {}
        for symbol in symbols:
            if isinstance(symbol, str):
                data = MarketData._mock_data.get(symbol.upper())
                if data:
                    result[symbol.upper()] = data.copy()
        return result

# Execute user code in restricted environment
try:
    # Restricted globals - only safe built-ins and our utilities
    restricted_globals = {
        '__builtins__': {
            'len': len,
            'range': range,
            'enumerate': enumerate,
            'zip': zip,
            'map': map,
            'filter': filter,
            'sum': sum,
            'min': min,
            'max': max,
            'abs': abs,
            'round': round,
            'sorted': sorted,
            'reversed': reversed,
            'list': list,
            'dict': dict,
            'tuple': tuple,
            'set': set,
            'str': str,
            'int': int,
            'float': float,
            'bool': bool,
            'type': type,
            'isinstance': isinstance,
            'print': print,
            'ValueError': ValueError,
            'TypeError': TypeError,
            'IndexError': IndexError,
            'KeyError': KeyError,
            'AttributeError': AttributeError
        },
        'math': math,
        'statistics': statistics,
        'datetime': datetime,
        'decimal': decimal,
        'FinancialUtils': FinancialUtils,
        'MarketData': MarketData
    }
    
    # Execute user code
    exec("""${userCode}""", restricted_globals)
    
    # Get captured output
    output = captured_output.getvalue()
    
    # Restore stdout
    sys.stdout = old_stdout
    
    # Return result as JSON
    result = {
        'success': True,
        'output': output,
        'error': None
    }
    print(json.dumps(result))
    
except Exception as e:
    # Restore stdout
    sys.stdout = old_stdout
    
    # Return error as JSON
    result = {
        'success': False,
        'output': captured_output.getvalue(),
        'error': str(e),
        'traceback': traceback.format_exc()
    }
    print(json.dumps(result))
`;
  }

  private async runWithMonitoring(tempFile: string, userId: string): Promise<any> {
    return new Promise((resolve, reject) => {
      const timeout = this.sandboxConfig.resourceLimits.maxExecutionTime;
      let childProcess: ChildProcess;
      let timeoutId: NodeJS.Timeout;
      let output = '';
      let errorOutput = '';

      // Set execution timeout
      timeoutId = setTimeout(() => {
        if (childProcess && !childProcess.killed) {
          childProcess.kill('SIGKILL');
        }
        const event: SecurityEvent = {
          type: 'timeout',
          severity: 'medium',
          description: `Python execution timeout: ${timeout}ms`,
          timestamp: new Date(),
          userId
        };
        this.securityEvents.push(event);
        SecurityLogger.logSecurityEvent(event);
        reject(new ExecutionTimeoutError('Python execution timeout', timeout));
      }, timeout);

      // Spawn Python process with restrictions
      childProcess = spawn('python3', [tempFile], {
        stdio: ['pipe', 'pipe', 'pipe'],
        env: {}, // Empty environment for security
        cwd: this.tempDir,
        timeout: timeout
      });

      // Handle stdout
      childProcess.stdout?.on('data', (data) => {
        const chunk = data.toString();
        output += chunk;
        
        // Parse console output
        const lines = chunk.split('\n').filter((line: string) => line.trim());
        lines.forEach((line: string) => {
          this.logs.push({
            type: 'log',
            message: line,
            timestamp: new Date()
          });
        });
      });

      // Handle stderr
      childProcess.stderr?.on('data', (data) => {
        const chunk = data.toString();
        errorOutput += chunk;
        
        this.logs.push({
          type: 'error',
          message: chunk,
          timestamp: new Date()
        });
      });

      // Handle process completion
      childProcess.on('close', (code, signal) => {
        clearTimeout(timeoutId);
        
        if (signal === 'SIGKILL') {
          reject(new ExecutionTimeoutError('Process killed due to timeout', timeout));
          return;
        }

        if (code === 0) {
          try {
            // Try to parse JSON output
            const result = JSON.parse(output.trim());
            if (result.success) {
              resolve(result.output || result);
            } else {
              reject(new Error(result.error || 'Python execution failed'));
            }
          } catch (parseError) {
            // If not JSON, return raw output
            resolve(output);
          }
        } else {
          reject(new Error(`Python process exited with code ${code}: ${errorOutput}`));
        }
      });

      // Handle process errors
      childProcess.on('error', (error) => {
        clearTimeout(timeoutId);
        reject(error);
      });
    });
  }

  private getMemoryUsage(): number {
    try {
      const usage = process.memoryUsage();
      return usage.heapUsed;
    } catch (error) {
      return 0;
    }
  }

  private getCpuUsage(): number {
    try {
      const usage = process.cpuUsage();
      return (usage.user + usage.system) / 1000000;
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

  private async cleanup(tempFile?: string): Promise<void> {
    if (tempFile) {
      try {
        await fs.unlink(tempFile);
      } catch (error) {
        // Ignore cleanup errors
      }
    }
  }
}