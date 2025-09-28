import winston from 'winston';
import config from '@/config';
import { SecurityEvent } from '@/types';

// Create logger instance
const logger = winston.createLogger({
  level: config.logging.level,
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  defaultMeta: { service: 'sandbox-worker' },
  transports: [
    // Write all logs with importance level of `error` or less to `error.log`
    new winston.transports.File({ 
      filename: 'logs/error.log', 
      level: 'error',
      maxsize: 5242880, // 5MB
      maxFiles: 5,
    }),
    // Write all logs to combined log file
    new winston.transports.File({ 
      filename: config.logging.file,
      maxsize: 5242880, // 5MB
      maxFiles: 10,
    }),
  ],
});

// Add console transport for development
if (config.server.nodeEnv !== 'production') {
  logger.add(new winston.transports.Console({
    format: winston.format.combine(
      winston.format.colorize(),
      winston.format.simple()
    )
  }));
}

// Security-specific logging functions
export class SecurityLogger {
  static logAuthenticationAttempt(
    userId: string, 
    success: boolean, 
    ip: string, 
    userAgent: string
  ): void {
    logger.info('Authentication attempt', {
      event: 'auth_attempt',
      userId,
      success,
      ip,
      userAgent,
      timestamp: new Date().toISOString()
    });
  }

  static logCodeExecution(
    userId: string, 
    codeHash: string, 
    language: string,
    success: boolean,
    executionTime: number,
    memoryUsage: number
  ): void {
    logger.info('Code execution', {
      event: 'code_execution',
      userId,
      codeHash,
      language,
      success,
      executionTime,
      memoryUsage,
      timestamp: new Date().toISOString()
    });
  }

  static logSecurityViolation(
    userId: string, 
    violation: string, 
    details: any,
    severity: 'low' | 'medium' | 'high' | 'critical' = 'medium'
  ): void {
    const logLevel = severity === 'critical' || severity === 'high' ? 'error' : 'warn';
    
    logger[logLevel]('Security violation', {
      event: 'security_violation',
      userId,
      violation,
      severity,
      details,
      timestamp: new Date().toISOString()
    });
  }

  static logSecurityEvent(event: SecurityEvent): void {
    const logLevel = event.severity === 'critical' || event.severity === 'high' ? 'error' : 'warn';
    
    logger[logLevel]('Security event', {
      event: 'security_event',
      type: event.type,
      severity: event.severity,
      description: event.description,
      userId: event.userId,
      pattern: event.pattern,
      timestamp: event.timestamp.toISOString()
    });
  }

  static logResourceLimit(
    userId: string,
    resource: string,
    limit: number,
    actual: number
  ): void {
    logger.warn('Resource limit exceeded', {
      event: 'resource_limit',
      userId,
      resource,
      limit,
      actual,
      timestamp: new Date().toISOString()
    });
  }

  static logExecutionTimeout(
    userId: string,
    timeout: number,
    actualTime: number
  ): void {
    logger.warn('Execution timeout', {
      event: 'execution_timeout',
      userId,
      timeout,
      actualTime,
      timestamp: new Date().toISOString()
    });
  }

  static logSystemEvent(
    event: string,
    details: any,
    level: 'info' | 'warn' | 'error' = 'info'
  ): void {
    logger[level]('System event', {
      event: 'system_event',
      type: event,
      details,
      timestamp: new Date().toISOString()
    });
  }

  static logPerformanceMetric(
    metric: string,
    value: number,
    unit: string,
    context?: any
  ): void {
    logger.info('Performance metric', {
      event: 'performance_metric',
      metric,
      value,
      unit,
      context,
      timestamp: new Date().toISOString()
    });
  }

  static logJobProcessing(
    jobId: string,
    status: 'started' | 'completed' | 'failed',
    processingTime?: number,
    error?: string
  ): void {
    const logLevel = status === 'failed' ? 'error' : 'info';
    
    logger[logLevel]('Job processing', {
      event: 'job_processing',
      jobId,
      status,
      processingTime,
      error,
      timestamp: new Date().toISOString()
    });
  }
}

export default logger;