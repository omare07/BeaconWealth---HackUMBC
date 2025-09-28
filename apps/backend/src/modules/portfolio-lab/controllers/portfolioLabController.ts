import { Request, Response } from 'express';
import { sandboxService } from '../services/sandboxService';
import { ExecutionRequest, StrategyTemplate } from '../types/sandbox';
import { logger } from '../../../shared/utils/logger';
import { strategyTemplates } from '../data/templates';

export class PortfolioLabController {
  // Execute code in sandbox
  static async executeCode(req: Request, res: Response): Promise<void> {
    try {
      const { code, language, projectId, timeout, memoryLimit, context } = req.body;
      const userId = (req as any).user?.id || 'anonymous';

      // Validate required fields
      if (!code || !language) {
        res.status(400).json({
          error: 'Missing required fields',
          message: 'Code and language are required'
        });
        return;
      }

      // Validate language
      if (!['javascript', 'python'].includes(language)) {
        res.status(400).json({
          error: 'Invalid language',
          message: 'Supported languages: javascript, python'
        });
        return;
      }

      const executionRequest: Partial<ExecutionRequest> = {
        userId,
        code,
        language,
        projectId,
        timeout,
        memoryLimit,
        context
      };

      // Execute code with retry logic
      const result = await sandboxService.executeWithRetry(executionRequest);

      logger.info('Code execution completed', {
        userId,
        language,
        success: result.success,
        executionTime: result.executionTime,
        securityEvents: result.securityEvents.length
      });

      res.json(result);
    } catch (error) {
      logger.error('Portfolio Lab code execution failed', {
        error: error instanceof Error ? error.message : String(error),
        userId: (req as any).user?.id,
        ip: req.ip
      });

      res.status(500).json({
        error: 'Code execution failed',
        message: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }

  // Get strategy templates
  static async getTemplates(req: Request, res: Response): Promise<void> {
    try {
      const { category, language, difficulty, search } = req.query;

      let templates = [...strategyTemplates];

      // Apply filters
      if (category && typeof category === 'string') {
        templates = templates.filter(t => t.category === category);
      }

      if (language && typeof language === 'string') {
        templates = templates.filter(t => t.language === language);
      }

      if (difficulty && typeof difficulty === 'string') {
        templates = templates.filter(t => t.difficulty === difficulty);
      }

      if (search && typeof search === 'string') {
        const searchLower = search.toLowerCase();
        templates = templates.filter(t => 
          t.name.toLowerCase().includes(searchLower) ||
          t.description.toLowerCase().includes(searchLower) ||
          t.tags.some(tag => tag.toLowerCase().includes(searchLower))
        );
      }

      res.json({
        templates: templates.map(t => ({
          id: t.id,
          name: t.name,
          description: t.description,
          language: t.language,
          category: t.category,
          difficulty: t.difficulty,
          tags: t.tags,
          expectedOutput: t.expectedOutput
        })),
        total: templates.length
      });
    } catch (error) {
      logger.error('Failed to get templates', error);
      res.status(500).json({
        error: 'Failed to retrieve templates',
        message: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }

  // Get specific template with code
  static async getTemplate(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const template = strategyTemplates.find(t => t.id === id);

      if (!template) {
        res.status(404).json({
          error: 'Template not found',
          message: `Template with id '${id}' does not exist`
        });
        return;
      }

      res.json(template);
    } catch (error) {
      logger.error('Failed to get template', error);
      res.status(500).json({
        error: 'Failed to retrieve template',
        message: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }

  // Get sandbox health status
  static async getSandboxHealth(req: Request, res: Response): Promise<void> {
    try {
      const health = await sandboxService.getHealth();
      res.json(health);
    } catch (error) {
      logger.error('Failed to get sandbox health', error);
      res.status(500).json({
        error: 'Failed to retrieve sandbox health',
        message: error instanceof Error ? error.message : 'Sandbox unavailable'
      });
    }
  }

  // Get sandbox metrics
  static async getSandboxMetrics(req: Request, res: Response): Promise<void> {
    try {
      const metrics = await sandboxService.getMetrics();
      res.json(metrics);
    } catch (error) {
      logger.error('Failed to get sandbox metrics', error);
      res.status(500).json({
        error: 'Failed to retrieve sandbox metrics',
        message: error instanceof Error ? error.message : 'Sandbox unavailable'
      });
    }
  }

  // Get active executions
  static async getActiveExecutions(req: Request, res: Response): Promise<void> {
    try {
      const executions = await sandboxService.getActiveExecutions();
      res.json(executions);
    } catch (error) {
      logger.error('Failed to get active executions', error);
      res.status(500).json({
        error: 'Failed to retrieve active executions',
        message: error instanceof Error ? error.message : 'Sandbox unavailable'
      });
    }
  }

  // Cancel execution
  static async cancelExecution(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const cancelled = await sandboxService.cancelExecution(id);

      if (cancelled) {
        res.json({
          message: 'Execution cancelled successfully',
          executionId: id
        });
      } else {
        res.status(404).json({
          error: 'Execution not found',
          message: `Execution with id '${id}' not found or already completed`
        });
      }
    } catch (error) {
      logger.error('Failed to cancel execution', error);
      res.status(500).json({
        error: 'Failed to cancel execution',
        message: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }

  // Validate code (dry run)
  static async validateCode(req: Request, res: Response): Promise<void> {
    try {
      const { code, language } = req.body;

      if (!code || !language) {
        res.status(400).json({
          error: 'Missing required fields',
          message: 'Code and language are required'
        });
        return;
      }

      // Basic validation without execution
      const validation = {
        valid: true,
        errors: [] as string[],
        warnings: [] as string[],
        securityIssues: [] as string[]
      };

      // Check code length
      if (code.length > 50000) {
        validation.valid = false;
        validation.errors.push('Code exceeds maximum length (50,000 characters)');
      }

      // Check for empty code
      if (!code.trim()) {
        validation.valid = false;
        validation.errors.push('Code cannot be empty');
      }

      // Basic security pattern detection
      const dangerousPatterns = [
        { pattern: /require\s*\(/, message: 'require() calls are not allowed' },
        { pattern: /import\s+.*\s+from/, message: 'import statements are not allowed' },
        { pattern: /eval\s*\(/, message: 'eval() calls are not allowed' },
        { pattern: /Function\s*\(/, message: 'Function constructor is not allowed' },
        { pattern: /process\./, message: 'process object access is not allowed' },
        { pattern: /global\./, message: 'global object access is not allowed' }
      ];

      for (const { pattern, message } of dangerousPatterns) {
        if (pattern.test(code)) {
          validation.securityIssues.push(message);
        }
      }

      // Language-specific validation
      if (language === 'python') {
        const pythonPatterns = [
          { pattern: /import\s+os/, message: 'os module import is not allowed' },
          { pattern: /import\s+sys/, message: 'sys module import is not allowed' },
          { pattern: /import\s+subprocess/, message: 'subprocess module import is not allowed' },
          { pattern: /open\s*\(/, message: 'file operations are not allowed' }
        ];

        for (const { pattern, message } of pythonPatterns) {
          if (pattern.test(code)) {
            validation.securityIssues.push(message);
          }
        }
      }

      if (validation.securityIssues.length > 0) {
        validation.valid = false;
      }

      res.json(validation);
    } catch (error) {
      logger.error('Code validation failed', error);
      res.status(500).json({
        error: 'Code validation failed',
        message: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }

  // Get template categories
  static async getTemplateCategories(req: Request, res: Response): Promise<void> {
    try {
      const categories = [...new Set(strategyTemplates.map(t => t.category))];
      const languages = [...new Set(strategyTemplates.map(t => t.language))];
      const difficulties = [...new Set(strategyTemplates.map(t => t.difficulty))];

      res.json({
        categories,
        languages,
        difficulties,
        totalTemplates: strategyTemplates.length
      });
    } catch (error) {
      logger.error('Failed to get template categories', error);
      res.status(500).json({
        error: 'Failed to retrieve template categories',
        message: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }
}