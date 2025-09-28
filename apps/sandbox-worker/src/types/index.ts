export interface ExecutionRequest {
  id: string;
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

export interface ResourceLimits {
  maxExecutionTime: number;
  maxMemoryUsage: number;
  maxCpuUsage: number;
  maxCodeLength: number;
  maxNestingLevel: number;
}

export interface SandboxConfig {
  resourceLimits: ResourceLimits;
  securitySettings: SecuritySettings;
  allowedModules: string[];
  blockedPatterns: RegExp[];
}

export interface SecuritySettings {
  enableStaticAnalysis: boolean;
  enableRuntimeMonitoring: boolean;
  enableNetworkIsolation: boolean;
  enableFileSystemRestrictions: boolean;
  logSecurityEvents: boolean;
}

export interface FinancialLibrary {
  name: string;
  version: string;
  functions: FinancialFunction[];
  safeMode: boolean;
}

export interface FinancialFunction {
  name: string;
  description: string;
  parameters: Parameter[];
  returnType: string;
  example: string;
}

export interface Parameter {
  name: string;
  type: string;
  required: boolean;
  description: string;
  defaultValue?: any;
}

export interface MarketData {
  symbol: string;
  price: number;
  change: number;
  changePercent: number;
  volume: number;
  timestamp: Date;
  high: number;
  low: number;
  open: number;
  close: number;
}

export interface Portfolio {
  id: string;
  name: string;
  positions: Position[];
  totalValue: number;
  totalReturn: number;
  totalReturnPercent: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface Position {
  symbol: string;
  quantity: number;
  averagePrice: number;
  currentPrice: number;
  marketValue: number;
  unrealizedGain: number;
  unrealizedGainPercent: number;
}

export interface BacktestResult {
  strategy: string;
  startDate: Date;
  endDate: Date;
  initialCapital: number;
  finalCapital: number;
  totalReturn: number;
  totalReturnPercent: number;
  sharpeRatio: number;
  maxDrawdown: number;
  trades: Trade[];
  performanceMetrics: PerformanceMetrics;
}

export interface Trade {
  symbol: string;
  action: 'buy' | 'sell';
  quantity: number;
  price: number;
  timestamp: Date;
  commission: number;
}

export interface PerformanceMetrics {
  totalTrades: number;
  winningTrades: number;
  losingTrades: number;
  winRate: number;
  averageWin: number;
  averageLoss: number;
  profitFactor: number;
  volatility: number;
  beta: number;
  alpha: number;
}

export interface JobData {
  executionRequest: ExecutionRequest;
  priority: number;
  attempts: number;
  maxAttempts: number;
}

export interface JobResult {
  executionResult: ExecutionResult;
  processingTime: number;
  queueTime: number;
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

export class SecurityError extends Error {
  constructor(
    message: string,
    public readonly type: string,
    public readonly severity: 'low' | 'medium' | 'high' | 'critical' = 'medium'
  ) {
    super(message);
    this.name = 'SecurityError';
  }
}

export class ResourceLimitError extends Error {
  constructor(
    message: string,
    public readonly resource: string,
    public readonly limit: number,
    public readonly actual: number
  ) {
    super(message);
    this.name = 'ResourceLimitError';
  }
}

export class ExecutionTimeoutError extends Error {
  constructor(message: string, public readonly timeout: number) {
    super(message);
    this.name = 'ExecutionTimeoutError';
  }
}