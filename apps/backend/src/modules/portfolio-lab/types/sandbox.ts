export interface ExecutionRequest {
  id?: string;
  userId: string;
  code: string;
  language: 'javascript' | 'python';
  projectId?: string;
  timeout?: number;
  memoryLimit?: number;
  context?: Record<string, any>;
}

export interface ExecutionResult {
  id: string;
  success: boolean;
  result?: any;
  error?: string;
  executionTime: number;
  memoryUsage: number;
  cpuUsage: number;
  logs: LogEntry[];
  securityEvents: SecurityEvent[];
  timestamp: Date;
}

export interface LogEntry {
  type: 'log' | 'error' | 'warn' | 'info';
  message: string;
  timestamp: Date;
}

export interface SecurityEvent {
  type: 'suspicious_pattern' | 'resource_limit' | 'timeout' | 'memory_limit' | 'security_violation';
  severity: 'low' | 'medium' | 'high' | 'critical';
  description: string;
  pattern?: string;
  timestamp: Date;
  userId: string;
  code?: string;
}

export interface SandboxMetrics {
  totalExecutions: number;
  successfulExecutions: number;
  failedExecutions: number;
  averageExecutionTime: number;
  averageMemoryUsage: number;
  averageCpuUsage: number;
  securityViolations: number;
  activeExecutions: number;
  queueLength: number;
  uptime: number;
}

export interface HealthCheck {
  status: 'healthy' | 'degraded' | 'unhealthy';
  timestamp: Date;
  services: ServiceHealth[];
  metrics: SandboxMetrics;
}

export interface ServiceHealth {
  name: string;
  status: 'up' | 'down' | 'degraded';
  responseTime?: number;
  error?: string;
}

export interface StrategyTemplate {
  id: string;
  name: string;
  description: string;
  language: 'javascript' | 'python';
  category: 'portfolio' | 'risk' | 'backtesting' | 'analysis';
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  code: string;
  expectedOutput: string;
  tags: string[];
}