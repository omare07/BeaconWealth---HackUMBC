import { JavaScriptExecutor } from '../services/JavaScriptExecutor';
import { PythonExecutor } from '../services/PythonExecutor';
import { createSandboxConfig } from '../config';
import { SecurityError, ResourceLimitError, ExecutionTimeoutError } from '../types';

describe('Sandbox Security Tests', () => {
  let jsExecutor: JavaScriptExecutor;
  let pythonExecutor: PythonExecutor;
  const sandboxConfig = createSandboxConfig();

  beforeEach(() => {
    jsExecutor = new JavaScriptExecutor(sandboxConfig);
    pythonExecutor = new PythonExecutor(sandboxConfig);
  });

  describe('JavaScript Security', () => {
    test('should block require() calls', async () => {
      const maliciousCode = `
        const fs = require('fs');
        fs.readFileSync('/etc/passwd');
      `;

      const result = await jsExecutor.executeCode({
        id: 'test-1',
        userId: 'test-user',
        code: maliciousCode,
        language: 'javascript'
      });

      expect(result.success).toBe(false);
      expect(result.error).toContain('Prohibited code pattern detected');
      expect(result.securityEvents.length).toBeGreaterThan(0);
    });

    test('should block import statements', async () => {
      const maliciousCode = `
        import fs from 'fs';
        fs.readFileSync('/etc/passwd');
      `;

      const result = await jsExecutor.executeCode({
        id: 'test-2',
        userId: 'test-user',
        code: maliciousCode,
        language: 'javascript'
      });

      expect(result.success).toBe(false);
      expect(result.error).toContain('Prohibited code pattern detected');
    });

    test('should block eval() calls', async () => {
      const maliciousCode = `
        eval('require("fs").readFileSync("/etc/passwd")');
      `;

      const result = await jsExecutor.executeCode({
        id: 'test-3',
        userId: 'test-user',
        code: maliciousCode,
        language: 'javascript'
      });

      expect(result.success).toBe(false);
      expect(result.error).toContain('Prohibited code pattern detected');
    });

    test('should block process access', async () => {
      const maliciousCode = `
        process.exit(1);
      `;

      const result = await jsExecutor.executeCode({
        id: 'test-4',
        userId: 'test-user',
        code: maliciousCode,
        language: 'javascript'
      });

      expect(result.success).toBe(false);
      expect(result.error).toContain('Prohibited code pattern detected');
    });

    test('should allow safe financial calculations', async () => {
      const safeCode = `
        const returns = [0.1, 0.05, -0.02, 0.08, 0.12];
        const sharpeRatio = FinancialUtils.calculateSharpeRatio(returns, 0.02);
        console.log('Sharpe Ratio:', sharpeRatio);
        sharpeRatio;
      `;

      const result = await jsExecutor.executeCode({
        id: 'test-5',
        userId: 'test-user',
        code: safeCode,
        language: 'javascript'
      });

      expect(result.success).toBe(true);
      expect(result.result).toBeDefined();
      expect(result.logs.length).toBeGreaterThan(0);
    });

    test('should enforce code length limits', async () => {
      const longCode = 'a'.repeat(60000); // Exceeds 50KB limit

      const result = await jsExecutor.executeCode({
        id: 'test-6',
        userId: 'test-user',
        code: longCode,
        language: 'javascript'
      });

      expect(result.success).toBe(false);
      expect(result.error).toContain('Code exceeds maximum length limit');
    });

    test('should enforce execution timeout', async () => {
      const infiniteLoopCode = `
        while (true) {
          // Infinite loop
        }
      `;

      const result = await jsExecutor.executeCode({
        id: 'test-7',
        userId: 'test-user',
        code: infiniteLoopCode,
        language: 'javascript'
      });

      expect(result.success).toBe(false);
      expect(result.error).toContain('timeout');
    });
  });

  describe('Python Security', () => {
    test('should block os module import', async () => {
      const maliciousCode = `
import os
os.system('rm -rf /')
      `;

      const result = await pythonExecutor.executeCode({
        id: 'test-8',
        userId: 'test-user',
        code: maliciousCode,
        language: 'python'
      });

      expect(result.success).toBe(false);
      expect(result.error).toContain('Prohibited Python pattern detected');
    });

    test('should block subprocess import', async () => {
      const maliciousCode = `
import subprocess
subprocess.call(['ls', '/'])
      `;

      const result = await pythonExecutor.executeCode({
        id: 'test-9',
        userId: 'test-user',
        code: maliciousCode,
        language: 'python'
      });

      expect(result.success).toBe(false);
      expect(result.error).toContain('Prohibited Python pattern detected');
    });

    test('should block file operations', async () => {
      const maliciousCode = `
with open('/etc/passwd', 'r') as f:
    print(f.read())
      `;

      const result = await pythonExecutor.executeCode({
        id: 'test-10',
        userId: 'test-user',
        code: maliciousCode,
        language: 'python'
      });

      expect(result.success).toBe(false);
      expect(result.error).toContain('Prohibited Python pattern detected');
    });

    test('should allow safe financial calculations', async () => {
      const safeCode = `
returns = [0.1, 0.05, -0.02, 0.08, 0.12]
sharpe_ratio = FinancialUtils.calculate_sharpe_ratio(returns, 0.02)
print(f"Sharpe Ratio: {sharpe_ratio}")
      `;

      const result = await pythonExecutor.executeCode({
        id: 'test-11',
        userId: 'test-user',
        code: safeCode,
        language: 'python'
      });

      expect(result.success).toBe(true);
      expect(result.logs.length).toBeGreaterThan(0);
    });
  });

  describe('Resource Limits', () => {
    test('should enforce memory limits', async () => {
      const memoryIntensiveCode = `
        const bigArray = [];
        for (let i = 0; i < 10000000; i++) {
          bigArray.push(new Array(1000).fill(i));
        }
      `;

      const result = await jsExecutor.executeCode({
        id: 'test-12',
        userId: 'test-user',
        code: memoryIntensiveCode,
        language: 'javascript'
      });

      // Should either complete or fail due to memory limit
      if (!result.success) {
        expect(result.error).toMatch(/memory|timeout/i);
      }
    });

    test('should handle syntax errors gracefully', async () => {
      const syntaxErrorCode = `
        const x = ;
        console.log(x);
      `;

      const result = await jsExecutor.executeCode({
        id: 'test-13',
        userId: 'test-user',
        code: syntaxErrorCode,
        language: 'javascript'
      });

      expect(result.success).toBe(false);
      expect(result.error).toBeDefined();
    });
  });

  describe('Market Data Access', () => {
    test('should provide safe market data access', async () => {
      const marketDataCode = `
        const applePrice = MarketData.getPrice('AAPL');
        const googleData = MarketData.getData('GOOGL');
        const multipleData = MarketData.getMultiple(['AAPL', 'MSFT']);
        
        console.log('AAPL Price:', applePrice);
        console.log('GOOGL Data:', googleData);
        console.log('Multiple Data:', multipleData);
        
        { applePrice, googleData, multipleData };
      `;

      const result = await jsExecutor.executeCode({
        id: 'test-14',
        userId: 'test-user',
        code: marketDataCode,
        language: 'javascript'
      });

      expect(result.success).toBe(true);
      expect(result.result).toBeDefined();
      expect(result.result.applePrice).toBeDefined();
      expect(result.result.googleData).toBeDefined();
      expect(result.result.multipleData).toBeDefined();
    });

    test('should limit market data requests', async () => {
      const excessiveRequestCode = `
        const symbols = [];
        for (let i = 0; i < 20; i++) {
          symbols.push('AAPL' + i);
        }
        MarketData.getMultiple(symbols);
      `;

      const result = await jsExecutor.executeCode({
        id: 'test-15',
        userId: 'test-user',
        code: excessiveRequestCode,
        language: 'javascript'
      });

      expect(result.success).toBe(false);
      expect(result.error).toContain('Maximum 10 symbols allowed');
    });
  });

  describe('Financial Utils', () => {
    test('should provide safe financial utility functions', async () => {
      const financialCode = `
        const initialValue = 1000;
        const finalValue = 1200;
        const simpleReturn = FinancialUtils.calculateReturn(initialValue, finalValue);
        
        const rate = 0.08;
        const periods = 5;
        const compoundReturn = FinancialUtils.calculateCompoundReturn(rate, periods);
        
        const returns = [0.1, 0.05, -0.02, 0.08, 0.12];
        const volatility = FinancialUtils.calculateVolatility(returns);
        
        console.log('Simple Return:', simpleReturn);
        console.log('Compound Return:', compoundReturn);
        console.log('Volatility:', volatility);
        
        { simpleReturn, compoundReturn, volatility };
      `;

      const result = await jsExecutor.executeCode({
        id: 'test-16',
        userId: 'test-user',
        code: financialCode,
        language: 'javascript'
      });

      expect(result.success).toBe(true);
      expect(result.result.simpleReturn).toBeCloseTo(0.2);
      expect(result.result.compoundReturn).toBeGreaterThan(0);
      expect(result.result.volatility).toBeGreaterThan(0);
    });

    test('should validate financial function inputs', async () => {
      const invalidInputCode = `
        FinancialUtils.calculateReturn('invalid', 1200);
      `;

      const result = await jsExecutor.executeCode({
        id: 'test-17',
        userId: 'test-user',
        code: invalidInputCode,
        language: 'javascript'
      });

      expect(result.success).toBe(false);
      expect(result.error).toContain('Invalid input');
    });
  });
});