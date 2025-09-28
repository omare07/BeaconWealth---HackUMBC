import axios, { AxiosInstance } from 'axios';
import { 
  ExecutionRequest, 
  ExecutionResult, 
  SandboxMetrics, 
  HealthCheck 
} from '../types/sandbox';
import { logger } from '../../../shared/utils/logger';

export interface SandboxServiceConfig {
  baseUrl: string;
  timeout: number;
  retries: number;
  apiKey?: string;
}

export class SandboxService {
  private client: AxiosInstance;
  private config: SandboxServiceConfig;

  constructor(config: SandboxServiceConfig) {
    this.config = config;
    this.client = axios.create({
      baseURL: config.baseUrl,
      timeout: config.timeout,
      headers: {
        'Content-Type': 'application/json',
        ...(config.apiKey && { 'Authorization': `Bearer ${config.apiKey}` })
      }
    });

    this.setupInterceptors();
  }

  private setupInterceptors(): void {
    // Request interceptor for logging
    this.client.interceptors.request.use(
      (config) => {
        logger.info('Sandbox request', {
          method: config.method,
          url: config.url,
          timestamp: new Date().toISOString()
        });
        return config;
      },
      (error) => {
        logger.error('Sandbox request error', error);
        return Promise.reject(error);
      }
    );

    // Response interceptor for logging and error handling
    this.client.interceptors.response.use(
      (response) => {
        logger.info('Sandbox response', {
          status: response.status,
          url: response.config.url,
          timestamp: new Date().toISOString()
        });
        return response;
      },
      (error) => {
        logger.error('Sandbox response error', {
          status: error.response?.status,
          message: error.message,
          url: error.config?.url
        });
        return Promise.reject(error);
      }
    );
  }

  async executeCode(request: Partial<ExecutionRequest>): Promise<ExecutionResult> {
    try {
      const response = await this.client.post('/execute', request);
      return response.data;
    } catch (error) {
      logger.error('Code execution failed', error);
      throw new Error(`Sandbox execution failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async getHealth(): Promise<HealthCheck> {
    try {
      const response = await this.client.get('/health');
      return response.data;
    } catch (error) {
      logger.error('Health check failed', error);
      throw new Error(`Sandbox health check failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async getMetrics(): Promise<SandboxMetrics> {
    try {
      const response = await this.client.get('/metrics');
      return response.data;
    } catch (error) {
      logger.error('Metrics retrieval failed', error);
      throw new Error(`Sandbox metrics retrieval failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async getActiveExecutions(): Promise<{ count: number; executions: any[] }> {
    try {
      const response = await this.client.get('/executions');
      return response.data;
    } catch (error) {
      logger.error('Active executions retrieval failed', error);
      throw new Error(`Active executions retrieval failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async cancelExecution(executionId: string): Promise<boolean> {
    try {
      const response = await this.client.delete(`/executions/${executionId}`);
      return response.status === 200;
    } catch (error) {
      logger.error('Execution cancellation failed', error);
      return false;
    }
  }

  async isHealthy(): Promise<boolean> {
    try {
      const health = await this.getHealth();
      return health.status === 'healthy';
    } catch (error) {
      return false;
    }
  }

  async executeWithRetry(request: Partial<ExecutionRequest>, maxRetries: number = 3): Promise<ExecutionResult> {
    let lastError: Error | null = null;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        return await this.executeCode(request);
      } catch (error) {
        lastError = error instanceof Error ? error : new Error(String(error));
        
        if (attempt < maxRetries) {
          const delay = Math.min(1000 * Math.pow(2, attempt - 1), 5000); // Exponential backoff, max 5s
          logger.warn(`Sandbox execution attempt ${attempt} failed, retrying in ${delay}ms`, {
            error: lastError.message,
            attempt,
            maxRetries
          });
          await new Promise(resolve => setTimeout(resolve, delay));
        }
      }
    }

    throw lastError || new Error('All retry attempts failed');
  }
}

// Default sandbox service instance
const defaultConfig: SandboxServiceConfig = {
  baseUrl: process.env.SANDBOX_WORKER_URL || 'http://localhost:3001',
  timeout: parseInt(process.env.SANDBOX_TIMEOUT || '35000', 10), // 35s timeout
  retries: parseInt(process.env.SANDBOX_RETRIES || '3', 10),
  apiKey: process.env.SANDBOX_API_KEY
};

export const sandboxService = new SandboxService(defaultConfig);