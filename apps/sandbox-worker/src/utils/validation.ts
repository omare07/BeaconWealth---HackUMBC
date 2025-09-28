import Joi from 'joi';
import { JSDOM } from 'jsdom';
import DOMPurify from 'dompurify';

// Initialize DOMPurify with JSDOM
const window = new JSDOM('').window;
const purify = DOMPurify(window as any);

// Validation schemas
export const codeExecutionSchema = Joi.object({
  code: Joi.string().max(50000).required(),
  language: Joi.string().valid('javascript', 'python').required(),
  userId: Joi.string().required(),
  projectId: Joi.string().uuid().optional(),
  timeout: Joi.number().integer().min(1000).max(30000).optional(),
  memoryLimit: Joi.number().integer().min(1024 * 1024).max(512 * 1024 * 1024).optional(),
  context: Joi.object().optional()
});

export const healthCheckSchema = Joi.object({
  includeMetrics: Joi.boolean().default(true),
  includeServices: Joi.boolean().default(true)
});

export const configUpdateSchema = Joi.object({
  resourceLimits: Joi.object({
    maxExecutionTime: Joi.number().integer().min(1000).max(60000).optional(),
    maxMemoryUsage: Joi.number().integer().min(1024 * 1024).max(1024 * 1024 * 1024).optional(),
    maxCpuUsage: Joi.number().min(0.1).max(1.0).optional(),
    maxCodeLength: Joi.number().integer().min(100).max(100000).optional(),
    maxNestingLevel: Joi.number().integer().min(5).max(50).optional()
  }).optional(),
  securitySettings: Joi.object({
    enableStaticAnalysis: Joi.boolean().optional(),
    enableRuntimeMonitoring: Joi.boolean().optional(),
    enableNetworkIsolation: Joi.boolean().optional(),
    enableFileSystemRestrictions: Joi.boolean().optional(),
    logSecurityEvents: Joi.boolean().optional()
  }).optional()
});

// Input sanitization utilities
export class InputSanitizer {
  static sanitizeString(input: string): string {
    return input
      .trim()
      .replace(/[<>]/g, '') // Remove potential HTML tags
      .replace(/javascript:/gi, '') // Remove javascript: protocol
      .replace(/on\w+=/gi, ''); // Remove event handlers
  }

  static sanitizeHtml(input: string): string {
    return purify.sanitize(input, {
      ALLOWED_TAGS: ['b', 'i', 'em', 'strong', 'p', 'br'],
      ALLOWED_ATTR: []
    });
  }

  static sanitizeCode(code: string): string {
    // Remove potentially dangerous imports/requires but preserve code structure
    return code
      .replace(/require\s*\(['"`][^'"`]*['"`]\)/g, '/* require removed */')
      .replace(/import\s+.*\s+from\s+['"`][^'"`]*['"`]/g, '/* import removed */')
      .replace(/eval\s*\(/g, '/* eval removed */(')
      .replace(/Function\s*\(/g, '/* Function removed */(');
  }

  static sanitizeFilename(filename: string): string {
    return filename
      .replace(/[^a-zA-Z0-9._-]/g, '_')
      .replace(/\.{2,}/g, '.')
      .substring(0, 255);
  }

  static sanitizeUserId(userId: string): string {
    // Ensure userId is alphanumeric with hyphens and underscores only
    return userId.replace(/[^a-zA-Z0-9_-]/g, '').substring(0, 50);
  }
}

// Security validation utilities
export class SecurityValidator {
  private static readonly suspiciousPatterns = [
    /union\s+select/i,
    /drop\s+table/i,
    /<script>/i,
    /javascript:/i,
    /eval\s*\(/i,
    /document\.cookie/i,
    /window\.location/i,
    /XMLHttpRequest/i,
    /fetch\s*\(/i,
    /WebSocket/i,
    /localStorage/i,
    /sessionStorage/i
  ];

  static validateCodeSafety(code: string): { safe: boolean; violations: string[] } {
    const violations: string[] = [];

    for (const pattern of this.suspiciousPatterns) {
      if (pattern.test(code)) {
        violations.push(`Suspicious pattern detected: ${pattern.source}`);
      }
    }

    return {
      safe: violations.length === 0,
      violations
    };
  }

  static validateRequestOrigin(origin: string | undefined): boolean {
    const allowedOrigins = [
      'http://localhost:3000',
      'http://localhost:5173',
      'https://beaconwealth.com',
      'https://app.beaconwealth.com'
    ];

    return !origin || allowedOrigins.includes(origin);
  }

  static validateUserAgent(userAgent: string | undefined): boolean {
    if (!userAgent) return false;

    // Block known bot patterns
    const botPatterns = [
      /bot/i,
      /crawler/i,
      /spider/i,
      /scraper/i,
      /curl/i,
      /wget/i,
      /python/i,
      /java/i
    ];

    return !botPatterns.some(pattern => pattern.test(userAgent));
  }

  static validateIPAddress(ip: string): boolean {
    // Block private/internal IP ranges for security
    const blockedRanges = [
      /^127\./,
      /^10\./,
      /^172\.(1[6-9]|2[0-9]|3[0-1])\./,
      /^192\.168\./,
      /^169\.254\./,
      /^::1$/,
      /^fc00:/,
      /^fe80:/
    ];

    // Allow localhost for development
    if (process.env.NODE_ENV === 'development' && ip === '127.0.0.1') {
      return true;
    }

    return !blockedRanges.some(range => range.test(ip));
  }
}

// Rate limiting utilities
export class RateLimitValidator {
  private static requestCounts = new Map<string, { count: number; resetTime: number }>();

  static checkRateLimit(
    key: string, 
    maxRequests: number, 
    windowMs: number
  ): { allowed: boolean; remaining: number; resetTime: number } {
    const now = Date.now();
    const record = this.requestCounts.get(key);

    if (!record || now > record.resetTime) {
      // New window or expired window
      this.requestCounts.set(key, {
        count: 1,
        resetTime: now + windowMs
      });
      return {
        allowed: true,
        remaining: maxRequests - 1,
        resetTime: now + windowMs
      };
    }

    if (record.count >= maxRequests) {
      // Rate limit exceeded
      return {
        allowed: false,
        remaining: 0,
        resetTime: record.resetTime
      };
    }

    // Increment count
    record.count++;
    this.requestCounts.set(key, record);

    return {
      allowed: true,
      remaining: maxRequests - record.count,
      resetTime: record.resetTime
    };
  }

  static cleanup(): void {
    const now = Date.now();
    for (const [key, record] of this.requestCounts.entries()) {
      if (now > record.resetTime) {
        this.requestCounts.delete(key);
      }
    }
  }
}

// Content validation
export class ContentValidator {
  static validateCodeContent(code: string, language: 'javascript' | 'python'): {
    valid: boolean;
    errors: string[];
    warnings: string[];
  } {
    const errors: string[] = [];
    const warnings: string[] = [];

    // Check for empty code
    if (!code.trim()) {
      errors.push('Code cannot be empty');
      return { valid: false, errors, warnings };
    }

    // Language-specific validation
    if (language === 'javascript') {
      return this.validateJavaScriptContent(code);
    } else if (language === 'python') {
      return this.validatePythonContent(code);
    }

    return { valid: true, errors, warnings };
  }

  private static validateJavaScriptContent(code: string): {
    valid: boolean;
    errors: string[];
    warnings: string[];
  } {
    const errors: string[] = [];
    const warnings: string[] = [];

    // Check for basic syntax issues
    try {
      // Simple syntax check - try to parse as function body
      new Function(code);
    } catch (syntaxError) {
      if (syntaxError instanceof SyntaxError) {
        errors.push(`Syntax error: ${syntaxError.message}`);
      }
    }

    // Check for infinite loops (basic detection)
    const infiniteLoopPatterns = [
      /while\s*\(\s*true\s*\)/,
      /for\s*\(\s*;\s*;\s*\)/,
      /while\s*\(\s*1\s*\)/
    ];

    for (const pattern of infiniteLoopPatterns) {
      if (pattern.test(code)) {
        warnings.push('Potential infinite loop detected');
        break;
      }
    }

    // Check for excessive recursion patterns
    if (/function\s+\w+[^}]*\1\s*\(/.test(code)) {
      warnings.push('Potential recursive function detected');
    }

    return {
      valid: errors.length === 0,
      errors,
      warnings
    };
  }

  private static validatePythonContent(code: string): {
    valid: boolean;
    errors: string[];
    warnings: string[];
  } {
    const errors: string[] = [];
    const warnings: string[] = [];

    // Check for basic Python syntax patterns
    const pythonSyntaxPatterns = [
      { pattern: /^\s*def\s+\w+\s*\([^)]*\)\s*:/, message: 'Function definition detected' },
      { pattern: /^\s*class\s+\w+/, message: 'Class definition detected' },
      { pattern: /^\s*if\s+__name__\s*==\s*['""]__main__['""]/, message: 'Main block detected' }
    ];

    // Check for infinite loops
    const infiniteLoopPatterns = [
      /while\s+True\s*:/,
      /while\s+1\s*:/,
      /for\s+\w+\s+in\s+itertools\.count\(\)/
    ];

    for (const pattern of infiniteLoopPatterns) {
      if (pattern.test(code)) {
        warnings.push('Potential infinite loop detected');
        break;
      }
    }

    // Check for indentation issues (basic)
    const lines = code.split('\n');
    let expectedIndent = 0;
    let hasIndentationError = false;

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      if (line.trim() === '') continue;

      const indent = line.length - line.trimStart().length;
      
      // Very basic indentation check
      if (line.trim().endsWith(':')) {
        expectedIndent += 4;
      } else if (indent < expectedIndent && line.trim() !== '') {
        expectedIndent = indent;
      }
    }

    return {
      valid: errors.length === 0,
      errors,
      warnings
    };
  }
}

// Export validation middleware
export const validateRequest = (schema: Joi.ObjectSchema) => {
  return (req: any, res: any, next: any) => {
    const { error, value } = schema.validate(req.body);
    
    if (error) {
      return res.status(400).json({
        error: 'Validation failed',
        details: error.details.map(detail => detail.message)
      });
    }
    
    req.validatedBody = value;
    next();
  };
};