import { EventEmitter } from 'events';
import { v4 as uuidv4 } from 'uuid';
import { 
  ExecutionRequest, 
  ExecutionResult, 
  SandboxConfig,
  SandboxMetrics,
  HealthCheck,
  ServiceHealth
} from '@/types';
import { JavaScriptExecutor } from './JavaScriptExecutor';
import { PythonExecutor } from './PythonExecutor';
import { SecurityLogger } from '@/utils/logger';
import { createSandboxConfig } from '@/config';

export class SandboxService extends EventEmitter {
  private jsExecutor: JavaScriptExecutor;
  private pythonExecutor: PythonExecutor;
  private sandboxConfig: SandboxConfig;
  private activeExecutions: Map<string, ExecutionRequest> = new Map();
  private metrics: SandboxMetrics;
  private startTime: Date;

  constructor() {
    super();
    this.sandboxConfig = createSandboxConfig();
    this.jsExecutor = new JavaScriptExecutor(this.sandboxConfig);
    this.pythonExecutor = new PythonExecutor(this.sandboxConfig);
    this.startTime = new Date();
    
    this.initializeMetrics();
    this.setupEventListeners();
  }

  private initializeMetrics(): void {
    this.metrics = {
      totalExecutions: 0,
      successfulExecutions: 0,
      failedExecutions: 0,
      averageExecutionTime: 0,
      averageMemoryUsage: 0,
      averageCpuUsage: 0,
      securityViolations: 0,
      activeExecutions: 0,
      queueLength: 0,
      uptime: 0
    };
  }

  private setupEventListeners(): void {
    // Listen to executor events
    this.jsExecutor.on('console', (data) => {
      this.emit('console', { ...data, language: 'javascript' });
    });

    this.pythonExecutor.on('console', (data) => {
      this.emit('console', { ...data, language: 'python' });
    });
  }

  async executeCode(request: Partial<ExecutionRequest>): Promise<ExecutionResult> {
    // Generate execution ID if not provided
    const executionRequest: ExecutionRequest = {
      id: request.id || uuidv4(),
      userId: request.userId || 'anonymous',
      code: request.code || '',
      language: request.language || 'javascript',
      projectId: request.projectId,
      timeout: request.timeout,
      memoryLimit: request.memoryLimit,
      context: request.context
    };

    // Validate request
    this.validateExecutionRequest(executionRequest);

    // Check concurrent execution limits
    if (this.activeExecutions.size >= 10) { // Max 10 concurrent executions
      throw new Error('Maximum concurrent executions reached');
    }

    // Add to active executions
    this.activeExecutions.set(executionRequest.id, executionRequest);
    this.metrics.activeExecutions = this.activeExecutions.size;

    try {
      SecurityLogger.logSystemEvent('execution_started', {
        id: executionRequest.id,
        userId: executionRequest.userId,
        language: executionRequest.language
      });

      let result: ExecutionResult;

      // Route to appropriate executor
      switch (executionRequest.language) {
        case 'javascript':
          result = await this.jsExecutor.executeCode(executionRequest);
          break;
        case 'python':
          result = await this.pythonExecutor.executeCode(executionRequest);
          break;
        default:
          throw new Error(`Unsupported language: ${executionRequest.language}`);
      }

      // Update metrics
      this.updateMetrics(result);

      SecurityLogger.logSystemEvent('execution_completed', {
        id: executionRequest.id,
        userId: executionRequest.userId,
        language: executionRequest.language,
        success: result.success,
        executionTime: result.executionTime
      });

      return result;
    } catch (error) {
      this.metrics.failedExecutions++;
      
      SecurityLogger.logSystemEvent('execution_failed', {
        id: executionRequest.id,
        userId: executionRequest.userId,
        language: executionRequest.language,
        error: error instanceof Error ? error.message : String(error)
      }, 'error');

      throw error;
    } finally {
      // Remove from active executions
      this.activeExecutions.delete(executionRequest.id);
      this.metrics.activeExecutions = this.activeExecutions.size;
    }
  }

  private validateExecutionRequest(request: ExecutionRequest): void {
    if (!request.code || request.code.trim().length === 0) {
      throw new Error('Code is required');
    }

    if (!['javascript', 'python'].includes(request.language)) {
      throw new Error('Invalid language. Supported: javascript, python');
    }

    if (request.code.length > this.sandboxConfig.resourceLimits.maxCodeLength) {
      throw new Error('Code exceeds maximum length limit');
    }

    if (request.timeout && request.timeout > this.sandboxConfig.resourceLimits.maxExecutionTime) {
      throw new Error('Timeout exceeds maximum allowed time');
    }

    if (request.memoryLimit && request.memoryLimit > this.sandboxConfig.resourceLimits.maxMemoryUsage) {
      throw new Error('Memory limit exceeds maximum allowed memory');
    }
  }

  private updateMetrics(result: ExecutionResult): void {
    this.metrics.totalExecutions++;
    
    if (result.success) {
      this.metrics.successfulExecutions++;
    } else {
      this.metrics.failedExecutions++;
    }

    // Update averages
    const totalSuccessful = this.metrics.successfulExecutions;
    if (totalSuccessful > 0) {
      this.metrics.averageExecutionTime = 
        (this.metrics.averageExecutionTime * (totalSuccessful - 1) + result.executionTime) / totalSuccessful;
      
      this.metrics.averageMemoryUsage = 
        (this.metrics.averageMemoryUsage * (totalSuccessful - 1) + result.memoryUsage) / totalSuccessful;
      
      this.metrics.averageCpuUsage = 
        (this.metrics.averageCpuUsage * (totalSuccessful - 1) + result.cpuUsage) / totalSuccessful;
    }

    // Count security violations
    this.metrics.securityViolations += result.securityEvents.length;

    // Update uptime
    this.metrics.uptime = Date.now() - this.startTime.getTime();

    // Log performance metrics
    SecurityLogger.logPerformanceMetric('execution_time', result.executionTime, 'ms', {
      language: result.success ? 'unknown' : 'unknown', // We'd need to pass this through
      success: result.success
    });

    SecurityLogger.logPerformanceMetric('memory_usage', result.memoryUsage, 'bytes', {
      success: result.success
    });
  }

  getMetrics(): SandboxMetrics {
    return {
      ...this.metrics,
      uptime: Date.now() - this.startTime.getTime(),
      activeExecutions: this.activeExecutions.size
    };
  }

  async getHealthCheck(): Promise<HealthCheck> {
    const services: ServiceHealth[] = [];

    // Check JavaScript executor
    try {
      const testResult = await this.jsExecutor.executeCode({
        id: 'health-check-js',
        userId: 'system',
        code: '1 + 1',
        language: 'javascript'
      });
      
      services.push({
        name: 'javascript-executor',
        status: testResult.success ? 'up' : 'degraded',
        responseTime: testResult.executionTime
      });
    } catch (error) {
      services.push({
        name: 'javascript-executor',
        status: 'down',
        error: error instanceof Error ? error.message : String(error)
      });
    }

    // Check Python executor
    try {
      const testResult = await this.pythonExecutor.executeCode({
        id: 'health-check-python',
        userId: 'system',
        code: 'print("test")',
        language: 'python'
      });
      
      services.push({
        name: 'python-executor',
        status: testResult.success ? 'up' : 'degraded',
        responseTime: testResult.executionTime
      });
    } catch (error) {
      services.push({
        name: 'python-executor',
        status: 'down',
        error: error instanceof Error ? error.message : String(error)
      });
    }

    // Determine overall status
    const downServices = services.filter(s => s.status === 'down');
    const degradedServices = services.filter(s => s.status === 'degraded');
    
    let status: 'healthy' | 'degraded' | 'unhealthy';
    if (downServices.length > 0) {
      status = 'unhealthy';
    } else if (degradedServices.length > 0) {
      status = 'degraded';
    } else {
      status = 'healthy';
    }

    return {
      status,
      timestamp: new Date(),
      services,
      metrics: this.getMetrics()
    };
  }

  getActiveExecutions(): ExecutionRequest[] {
    return Array.from(this.activeExecutions.values());
  }

  async cancelExecution(executionId: string): Promise<boolean> {
    const execution = this.activeExecutions.get(executionId);
    if (!execution) {
      return false;
    }

    // Remove from active executions
    this.activeExecutions.delete(executionId);
    this.metrics.activeExecutions = this.activeExecutions.size;

    SecurityLogger.logSystemEvent('execution_cancelled', {
      id: executionId,
      userId: execution.userId
    });

    return true;
  }

  getSandboxConfig(): SandboxConfig {
    return { ...this.sandboxConfig };
  }

  updateSandboxConfig(newConfig: Partial<SandboxConfig>): void {
    this.sandboxConfig = { ...this.sandboxConfig, ...newConfig };
    
    // Recreate executors with new config
    this.jsExecutor = new JavaScriptExecutor(this.sandboxConfig);
    this.pythonExecutor = new PythonExecutor(this.sandboxConfig);
    
    this.setupEventListeners();

    SecurityLogger.logSystemEvent('config_updated', {
      newConfig: newConfig
    });
  }
}