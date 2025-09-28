import React, { useState, useRef } from 'react';
import {
  CodeBracketIcon,
  PlayIcon,
  StopIcon,
  DocumentTextIcon,
  ChartBarIcon,
  ClockIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, ScatterChart, Scatter, Legend, Cell } from 'recharts';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import {
  TRowePriceColors,
  ChartTheme,
  getSeriesColor,
  formatCurrency
} from '../constants/chartTheme';

interface ExecutionResult {
  id: string;
  success: boolean;
  output: any;
  logs: string[];
  executionTime: number;
  timestamp: Date;
}

interface Template {
  id: string;
  name: string;
  description: string;
  language: 'javascript' | 'python';
  code: string;
  category: string;
}

const SAMPLE_TEMPLATES: Template[] = [
  {
    id: 'portfolio-optimization',
    name: 'Portfolio Optimization',
    description: 'Modern Portfolio Theory implementation',
    language: 'javascript',
    category: 'Optimization',
    code: `// Portfolio Optimization Example
const stocks = ['AAPL', 'GOOGL', 'MSFT', 'TSLA'];
const returns = [0.12, 0.15, 0.10, 0.18];
const risks = [0.20, 0.25, 0.18, 0.35];

function calculateSharpeRatio(expectedReturn, riskFreeRate, volatility) {
  return (expectedReturn - riskFreeRate) / volatility;
}

function optimizePortfolio(stocks, returns, risks) {
  const riskFreeRate = 0.02;
  const sharpeRatios = returns.map((ret, i) => 
    calculateSharpeRatio(ret, riskFreeRate, risks[i])
  );
  
  console.log('Sharpe Ratios:', sharpeRatios);
  
  // Simple equal-weight portfolio
  const weights = new Array(stocks.length).fill(1 / stocks.length);
  const portfolioReturn = weights.reduce((sum, w, i) => sum + w * returns[i], 0);
  const portfolioRisk = Math.sqrt(weights.reduce((sum, w, i) => sum + Math.pow(w * risks[i], 2), 0));
  
  return {
    stocks,
    weights,
    expectedReturn: portfolioReturn,
    risk: portfolioRisk,
    sharpeRatio: calculateSharpeRatio(portfolioReturn, riskFreeRate, portfolioRisk)
  };
}

const result = optimizePortfolio(stocks, returns, risks);
console.log('Optimized Portfolio:', result);

// Return result for visualization
result;`
  },
  {
    id: 'risk-analysis',
    name: 'Risk Analysis',
    description: 'Value at Risk (VaR) calculation',
    language: 'javascript',
    category: 'Risk Management',
    code: `// Risk Analysis - Value at Risk (VaR)
const portfolioValue = 100000;
const dailyReturns = [-0.02, 0.01, -0.015, 0.025, -0.01, 0.02, -0.005];

function calculateVaR(returns, confidence = 0.95, portfolioValue = 100000) {
  const sortedReturns = [...returns].sort((a, b) => a - b);
  const index = Math.floor((1 - confidence) * sortedReturns.length);
  const varReturn = sortedReturns[index];
  const varAmount = portfolioValue * Math.abs(varReturn);
  
  return {
    confidence: confidence * 100,
    varReturn: varReturn,
    varAmount: varAmount,
    interpretation: \`There is a \${(1-confidence)*100}% chance of losing more than $\${varAmount.toFixed(2)} in a single day\`
  };
}

const var95 = calculateVaR(dailyReturns, 0.95, portfolioValue);
const var99 = calculateVaR(dailyReturns, 0.99, portfolioValue);

console.log('95% VaR:', var95);
console.log('99% VaR:', var99);

// Return results
{ var95, var99, portfolioValue };`
  },
  {
    id: 'backtesting',
    name: 'Strategy Backtesting',
    description: 'Simple moving average crossover strategy',
    language: 'javascript',
    category: 'Backtesting',
    code: `// Moving Average Crossover Strategy
const prices = [100, 102, 98, 105, 107, 103, 110, 108, 112, 115, 113, 118, 120, 117, 122];

function calculateSMA(prices, period) {
  const sma = [];
  for (let i = period - 1; i < prices.length; i++) {
    const sum = prices.slice(i - period + 1, i + 1).reduce((a, b) => a + b, 0);
    sma.push(sum / period);
  }
  return sma;
}

function backtestStrategy(prices, shortPeriod = 5, longPeriod = 10) {
  const shortSMA = calculateSMA(prices, shortPeriod);
  const longSMA = calculateSMA(prices, longPeriod);
  
  let position = 0; // 0 = no position, 1 = long
  let trades = [];
  let portfolio = 10000;
  let shares = 0;
  
  for (let i = 1; i < shortSMA.length; i++) {
    const priceIndex = i + longPeriod - 1;
    const currentPrice = prices[priceIndex];
    
    // Buy signal: short SMA crosses above long SMA
    if (shortSMA[i] > longSMA[i] && shortSMA[i-1] <= longSMA[i-1] && position === 0) {
      shares = Math.floor(portfolio / currentPrice);
      portfolio -= shares * currentPrice;
      position = 1;
      trades.push({ type: 'BUY', price: currentPrice, shares, date: i });
    }
    
    // Sell signal: short SMA crosses below long SMA
    if (shortSMA[i] < longSMA[i] && shortSMA[i-1] >= longSMA[i-1] && position === 1) {
      portfolio += shares * currentPrice;
      trades.push({ type: 'SELL', price: currentPrice, shares, date: i });
      shares = 0;
      position = 0;
    }
  }
  
  // Close final position
  if (position === 1) {
    portfolio += shares * prices[prices.length - 1];
  }
  
  const totalReturn = ((portfolio - 10000) / 10000) * 100;
  
  return {
    finalValue: portfolio,
    totalReturn: totalReturn,
    trades: trades,
    shortSMA: shortSMA,
    longSMA: longSMA
  };
}

const result = backtestStrategy(prices);
console.log('Backtest Results:', result);
console.log(\`Total Return: \${result.totalReturn.toFixed(2)}%\`);

result;`
  }
];

export default function PortfolioLabPage() {
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);
  const [code, setCode] = useState('');
  const [language, setLanguage] = useState<'javascript' | 'python'>('javascript');
  const [isExecuting, setIsExecuting] = useState(false);
  const [executionResults, setExecutionResults] = useState<ExecutionResult[]>([]);
  const [activeTab, setActiveTab] = useState<'editor' | 'results' | 'templates'>('editor');

  const generateMockAnalysisData = () => {
    // Generate different types of analysis data based on selected template
    if (selectedTemplate?.id === 'portfolio-optimization') {
      return {
        type: 'portfolio-optimization',
        data: {
          portfolioValue: 125000,
          totalReturn: 25.0,
          sharpeRatio: 1.45,
          maxDrawdown: -8.2,
          weights: [
            { stock: 'AAPL', weight: 0.3, expectedReturn: 0.12 },
            { stock: 'GOOGL', weight: 0.25, expectedReturn: 0.15 },
            { stock: 'MSFT', weight: 0.25, expectedReturn: 0.10 },
            { stock: 'TSLA', weight: 0.2, expectedReturn: 0.18 }
          ],
          riskReturn: [
            { risk: 0.15, return: 0.08 },
            { risk: 0.18, return: 0.10 },
            { risk: 0.22, return: 0.12 },
            { risk: 0.25, return: 0.13 },
            { risk: 0.30, return: 0.15 }
          ]
        }
      };
    } else if (selectedTemplate?.id === 'backtesting') {
      return {
        type: 'backtesting',
        data: {
          finalValue: 12500,
          totalReturn: 25.0,
          trades: 8,
          winRate: 62.5,
          performance: [
            { date: '2024-01', value: 10000, benchmark: 10000 },
            { date: '2024-02', value: 10200, benchmark: 10100 },
            { date: '2024-03', value: 9800, benchmark: 10050 },
            { date: '2024-04', value: 10500, benchmark: 10200 },
            { date: '2024-05', value: 11200, benchmark: 10400 },
            { date: '2024-06', value: 12500, benchmark: 10800 }
          ],
          monthlyReturns: [
            { month: 'Jan', return: 2.0 },
            { month: 'Feb', return: -3.9 },
            { month: 'Mar', return: 7.1 },
            { month: 'Apr', return: 6.7 },
            { month: 'May', return: 11.6 }
          ]
        }
      };
    } else {
      return {
        type: 'risk-analysis',
        data: {
          var95: 2500,
          var99: 4200,
          portfolioValue: 100000,
          riskMetrics: [
            { metric: 'VaR 95%', value: 2500 },
            { metric: 'VaR 99%', value: 4200 },
            { metric: 'Expected Shortfall', value: 3200 },
            { metric: 'Max Drawdown', value: 5800 }
          ]
        }
      };
    }
  };

  const executeCode = async () => {
    if (!code.trim() || isExecuting) return;
    
    setIsExecuting(true);
    
    // Simulate code execution
    setTimeout(() => {
      const analysisData = generateMockAnalysisData();
      
      const mockResult: ExecutionResult = {
        id: Date.now().toString(),
        success: Math.random() > 0.2, // 80% success rate
        output: analysisData,
        logs: [
          'Executing portfolio analysis...',
          'Loading market data...',
          'Calculating returns...',
          'Analysis complete!'
        ],
        executionTime: 1.2,
        timestamp: new Date()
      };
      
      setExecutionResults(prev => [mockResult, ...prev]);
      setIsExecuting(false);
      setActiveTab('results');
    }, 2000);
  };

  const loadTemplate = (template: Template) => {
    setSelectedTemplate(template);
    setCode(template.code);
    setLanguage(template.language);
    setActiveTab('editor');
  };

  const renderVisualization = (result: ExecutionResult) => {
    if (!result.success || !result.output) return null;

    const { type, data } = result.output;

    switch (type) {
      case 'portfolio-optimization':
        return (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
            {/* Portfolio Weights */}
            <Card variant="elevated" padding="md">
              <h5 className="body-sm font-mono text-primary-600 mb-3">Optimal Portfolio Weights</h5>
              <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.weights} margin={{ top: 12, right: 12, left: 32, bottom: 32 }}>
                    <CartesianGrid
                      strokeDasharray={ChartTheme.grid.strokeDasharray}
                      stroke={ChartTheme.grid.stroke}
                      strokeWidth={ChartTheme.grid.strokeWidth}
                      opacity={ChartTheme.grid.opacity}
                    />
                    <XAxis
                      dataKey="stock"
                      stroke={ChartTheme.axis.stroke}
                      fontSize={ChartTheme.axis.tick.fontSize}
                      fontWeight={ChartTheme.axis.fontWeight}
                      tick={{ fill: ChartTheme.axis.tick.fill }}
                      label={{
                        value: 'Stock Symbol',
                        position: 'insideBottom',
                        offset: -12,
                        style: {
                          textAnchor: 'middle',
                          fill: ChartTheme.axis.label.fill,
                          fontSize: ChartTheme.axis.label.fontSize,
                          fontWeight: ChartTheme.axis.label.fontWeight
                        }
                      }}
                    />
                    <YAxis
                      stroke={ChartTheme.axis.stroke}
                      fontSize={ChartTheme.axis.tick.fontSize}
                      fontWeight={ChartTheme.axis.fontWeight}
                      tick={{ fill: ChartTheme.axis.tick.fill }}
                      tickFormatter={(value) => `${(value * 100).toFixed(0)}%`}
                      label={{
                        value: 'Weight (%)',
                        angle: -90,
                        position: 'insideLeft',
                        style: {
                          textAnchor: 'middle',
                          fill: ChartTheme.axis.label.fill,
                          fontSize: ChartTheme.axis.label.fontSize,
                          fontWeight: ChartTheme.axis.label.fontWeight
                        }
                      }}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: ChartTheme.tooltip.backgroundColor,
                        border: ChartTheme.tooltip.border,
                        borderRadius: ChartTheme.tooltip.borderRadius,
                        color: ChartTheme.tooltip.color,
                        fontSize: ChartTheme.tooltip.fontSize,
                        fontWeight: ChartTheme.tooltip.fontWeight,
                        padding: ChartTheme.tooltip.padding,
                        boxShadow: ChartTheme.tooltip.boxShadow
                      }}
                      formatter={(value: number) => [`${(value * 100).toFixed(1)}%`, 'Portfolio Weight']}
                      labelStyle={{ color: TRowePriceColors.chart.textMuted }}
                    />
                    <Bar
                      dataKey="weight"
                      fill={TRowePriceColors.primary.blue}
                      radius={ChartTheme.bar.radius}
                      name="Weight"
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>

            {/* Risk-Return Scatter */}
            <Card variant="elevated" padding="md">
              <h5 className="body-sm font-mono text-primary-600 mb-3">Efficient Frontier</h5>
              <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <ScatterChart data={data.riskReturn} margin={{ top: 12, right: 12, left: 44, bottom: 44 }}>
                    <CartesianGrid
                      strokeDasharray={ChartTheme.grid.strokeDasharray}
                      stroke={ChartTheme.grid.stroke}
                      strokeWidth={ChartTheme.grid.strokeWidth}
                      opacity={ChartTheme.grid.opacity}
                    />
                    <XAxis
                      dataKey="risk"
                      stroke={ChartTheme.axis.stroke}
                      fontSize={ChartTheme.axis.tick.fontSize}
                      fontWeight={ChartTheme.axis.fontWeight}
                      tick={{ fill: ChartTheme.axis.tick.fill }}
                      tickFormatter={(value) => `${(value * 100).toFixed(0)}%`}
                      label={{
                        value: 'Risk (Volatility %)',
                        position: 'insideBottom',
                        offset: -12,
                        style: {
                          textAnchor: 'middle',
                          fill: ChartTheme.axis.label.fill,
                          fontSize: ChartTheme.axis.label.fontSize,
                          fontWeight: ChartTheme.axis.label.fontWeight
                        }
                      }}
                    />
                    <YAxis
                      dataKey="return"
                      stroke={ChartTheme.axis.stroke}
                      fontSize={ChartTheme.axis.tick.fontSize}
                      fontWeight={ChartTheme.axis.fontWeight}
                      tick={{ fill: ChartTheme.axis.tick.fill }}
                      tickFormatter={(value) => `${(value * 100).toFixed(0)}%`}
                      label={{
                        value: 'Expected Return (%)',
                        angle: -90,
                        position: 'insideLeft',
                        style: {
                          textAnchor: 'middle',
                          fill: ChartTheme.axis.label.fill,
                          fontSize: ChartTheme.axis.label.fontSize,
                          fontWeight: ChartTheme.axis.label.fontWeight
                        }
                      }}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: ChartTheme.tooltip.backgroundColor,
                        border: ChartTheme.tooltip.border,
                        borderRadius: ChartTheme.tooltip.borderRadius,
                        color: ChartTheme.tooltip.color,
                        fontSize: ChartTheme.tooltip.fontSize,
                        fontWeight: ChartTheme.tooltip.fontWeight,
                        padding: ChartTheme.tooltip.padding,
                        boxShadow: ChartTheme.tooltip.boxShadow
                      }}
                      formatter={(value: number, name: string) => [
                        `${(value * 100).toFixed(1)}%`,
                        name === 'risk' ? 'Risk (Volatility)' : 'Expected Return'
                      ]}
                      labelStyle={{ color: TRowePriceColors.chart.textMuted }}
                    />
                    <Scatter dataKey="return" fill={TRowePriceColors.gold.primary} name="Portfolio Options" />
                  </ScatterChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </div>
        );

      case 'backtesting':
        return (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
            {/* Performance Chart */}
            <Card variant="elevated" padding="md">
              <h5 className="body-sm font-mono text-primary-600 mb-3">Backtest Performance</h5>
              <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={data.performance} margin={{ top: 12, right: 12, left: 44, bottom: 44 }}>
                    <CartesianGrid
                      strokeDasharray={ChartTheme.grid.strokeDasharray}
                      stroke={ChartTheme.grid.stroke}
                      strokeWidth={ChartTheme.grid.strokeWidth}
                      opacity={ChartTheme.grid.opacity}
                    />
                    <XAxis
                      dataKey="date"
                      stroke={ChartTheme.axis.stroke}
                      fontSize={ChartTheme.axis.tick.fontSize}
                      fontWeight={ChartTheme.axis.fontWeight}
                      tick={{ fill: ChartTheme.axis.tick.fill }}
                      label={{
                        value: 'Date',
                        position: 'insideBottom',
                        offset: -12,
                        style: {
                          textAnchor: 'middle',
                          fill: ChartTheme.axis.label.fill,
                          fontSize: ChartTheme.axis.label.fontSize,
                          fontWeight: ChartTheme.axis.label.fontWeight
                        }
                      }}
                    />
                    <YAxis
                      stroke={ChartTheme.axis.stroke}
                      fontSize={ChartTheme.axis.tick.fontSize}
                      fontWeight={ChartTheme.axis.fontWeight}
                      tick={{ fill: ChartTheme.axis.tick.fill }}
                      tickFormatter={(value) => `$${(value / 1000).toFixed(0)}K`}
                      label={{
                        value: 'Portfolio Value ($)',
                        angle: -90,
                        position: 'insideLeft',
                        style: {
                          textAnchor: 'middle',
                          fill: ChartTheme.axis.label.fill,
                          fontSize: ChartTheme.axis.label.fontSize,
                          fontWeight: ChartTheme.axis.label.fontWeight
                        }
                      }}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: ChartTheme.tooltip.backgroundColor,
                        border: ChartTheme.tooltip.border,
                        borderRadius: ChartTheme.tooltip.borderRadius,
                        color: ChartTheme.tooltip.color,
                        fontSize: ChartTheme.tooltip.fontSize,
                        fontWeight: ChartTheme.tooltip.fontWeight,
                        padding: ChartTheme.tooltip.padding,
                        boxShadow: ChartTheme.tooltip.boxShadow
                      }}
                      formatter={(value: number, name: string) => [
                        `$${value.toLocaleString()}`,
                        name === 'value' ? 'Trading Strategy' : 'Buy & Hold Benchmark'
                      ]}
                      labelStyle={{ color: TRowePriceColors.chart.textMuted }}
                    />
                    <Legend wrapperStyle={ChartTheme.legend.wrapperStyle} />
                    <Line
                      type="monotone"
                      dataKey="value"
                      stroke={TRowePriceColors.primary.blue}
                      strokeWidth={ChartTheme.line.strokeWidth}
                      dot={false}
                      activeDot={{
                        r: ChartTheme.line.activeDot.r,
                        stroke: TRowePriceColors.primary.blue,
                        strokeWidth: ChartTheme.line.activeDot.strokeWidth,
                        fill: ChartTheme.line.activeDot.fill
                      }}
                      name="Trading Strategy"
                    />
                    <Line
                      type="monotone"
                      dataKey="benchmark"
                      stroke={TRowePriceColors.gray[500]}
                      strokeWidth={2}
                      strokeDasharray="6 4"
                      dot={false}
                      activeDot={{
                        r: 4,
                        stroke: TRowePriceColors.gray[500],
                        strokeWidth: 2,
                        fill: ChartTheme.line.activeDot.fill
                      }}
                      name="Buy & Hold"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </Card>

            {/* Monthly Returns */}
            <Card variant="elevated" padding="md">
              <h5 className="body-sm font-mono text-primary-600 mb-3">Monthly Returns Distribution</h5>
              <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.monthlyReturns} margin={{ top: 12, right: 12, left: 32, bottom: 32 }}>
                    <CartesianGrid
                      strokeDasharray={ChartTheme.grid.strokeDasharray}
                      stroke={ChartTheme.grid.stroke}
                      strokeWidth={ChartTheme.grid.strokeWidth}
                      opacity={ChartTheme.grid.opacity}
                    />
                    <XAxis
                      dataKey="month"
                      stroke={ChartTheme.axis.stroke}
                      fontSize={ChartTheme.axis.tick.fontSize}
                      fontWeight={ChartTheme.axis.fontWeight}
                      tick={{ fill: ChartTheme.axis.tick.fill }}
                      label={{
                        value: 'Month',
                        position: 'insideBottom',
                        offset: -12,
                        style: {
                          textAnchor: 'middle',
                          fill: ChartTheme.axis.label.fill,
                          fontSize: ChartTheme.axis.label.fontSize,
                          fontWeight: ChartTheme.axis.label.fontWeight
                        }
                      }}
                    />
                    <YAxis
                      stroke={ChartTheme.axis.stroke}
                      fontSize={ChartTheme.axis.tick.fontSize}
                      fontWeight={ChartTheme.axis.fontWeight}
                      tick={{ fill: ChartTheme.axis.tick.fill }}
                      tickFormatter={(value) => `${value}%`}
                      label={{
                        value: 'Return (%)',
                        angle: -90,
                        position: 'insideLeft',
                        style: {
                          textAnchor: 'middle',
                          fill: ChartTheme.axis.label.fill,
                          fontSize: ChartTheme.axis.label.fontSize,
                          fontWeight: ChartTheme.axis.label.fontWeight
                        }
                      }}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: ChartTheme.tooltip.backgroundColor,
                        border: ChartTheme.tooltip.border,
                        borderRadius: ChartTheme.tooltip.borderRadius,
                        color: ChartTheme.tooltip.color,
                        fontSize: ChartTheme.tooltip.fontSize,
                        fontWeight: ChartTheme.tooltip.fontWeight,
                        padding: ChartTheme.tooltip.padding,
                        boxShadow: ChartTheme.tooltip.boxShadow
                      }}
                      formatter={(value: number) => [`${value.toFixed(1)}%`, 'Monthly Return']}
                      labelStyle={{ color: TRowePriceColors.chart.textMuted }}
                    />
                    <Bar dataKey="return" radius={ChartTheme.bar.radius} name="Monthly Return">
                      {data.monthlyReturns.map((entry: any, index: number) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={entry.return >= 0 ? TRowePriceColors.chart.positive : TRowePriceColors.chart.negative}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </div>
        );

      case 'risk-analysis':
        return (
          <div className="mb-4">
            <Card variant="elevated" padding="md">
              <h5 className="body-sm font-mono text-primary-600 mb-3">Risk Assessment Metrics</h5>
              <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.riskMetrics} margin={{ top: 12, right: 12, left: 44, bottom: 64 }}>
                    <CartesianGrid
                      strokeDasharray={ChartTheme.grid.strokeDasharray}
                      stroke={ChartTheme.grid.stroke}
                      strokeWidth={ChartTheme.grid.strokeWidth}
                      opacity={ChartTheme.grid.opacity}
                    />
                    <XAxis
                      dataKey="metric"
                      stroke={ChartTheme.axis.stroke}
                      fontSize={9}
                      fontWeight={ChartTheme.axis.fontWeight}
                      tick={{ fill: ChartTheme.axis.tick.fill }}
                      angle={-45}
                      textAnchor="end"
                      height={64}
                    />
                    <YAxis
                      stroke={ChartTheme.axis.stroke}
                      fontSize={ChartTheme.axis.tick.fontSize}
                      fontWeight={ChartTheme.axis.fontWeight}
                      tick={{ fill: ChartTheme.axis.tick.fill }}
                      tickFormatter={(value) => `$${(value / 1000).toFixed(1)}K`}
                      label={{
                        value: 'Risk Amount ($)',
                        angle: -90,
                        position: 'insideLeft',
                        style: {
                          textAnchor: 'middle',
                          fill: ChartTheme.axis.label.fill,
                          fontSize: ChartTheme.axis.label.fontSize,
                          fontWeight: ChartTheme.axis.label.fontWeight
                        }
                      }}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: ChartTheme.tooltip.backgroundColor,
                        border: ChartTheme.tooltip.border,
                        borderRadius: ChartTheme.tooltip.borderRadius,
                        color: ChartTheme.tooltip.color,
                        fontSize: ChartTheme.tooltip.fontSize,
                        fontWeight: ChartTheme.tooltip.fontWeight,
                        padding: ChartTheme.tooltip.padding,
                        boxShadow: ChartTheme.tooltip.boxShadow
                      }}
                      formatter={(value: number) => [`$${value.toLocaleString()}`, 'Potential Loss']}
                      labelStyle={{ color: TRowePriceColors.chart.textMuted }}
                    />
                    <Bar
                      dataKey="value"
                      fill={TRowePriceColors.gold.primary}
                      radius={ChartTheme.bar.radius}
                      name="Risk Amount"
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </div>
        );

      default:
        return null;
    }
  };

  const renderExecutionResult = (result: ExecutionResult) => (
    <div key={result.id} className="mb-6">
      <Card variant={result.success ? 'elevated' : 'default'} padding="md" className={result.success ? 'glow-primary' : ''}>
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center space-x-2">
            {result.success ? (
              <CheckCircleIcon className="w-5 h-5 text-success-500" />
            ) : (
              <ExclamationTriangleIcon className="w-5 h-5 text-error-500" />
            )}
            <span className={`body-sm font-mono ${result.success ? 'text-success-500' : 'text-error-500'}`}>
              {result.success ? 'Execution Successful' : 'Execution Failed'}
            </span>
          </div>
          <div className="flex items-center space-x-4 text-xs text-text-muted">
            <span className="flex items-center space-x-1">
              <ClockIcon className="w-3 h-3" />
              <span>{result.executionTime}s</span>
            </span>
            <span>{result.timestamp.toLocaleTimeString()}</span>
          </div>
        </div>
        
        {/* Logs */}
        <div className="mb-3">
          <h4 className="body-sm font-mono text-text-secondary mb-2">Execution Logs:</h4>
          <div className="bg-navy-900 p-3 rounded-md border border-border-secondary max-h-32 overflow-y-auto">
            {result.logs.map((log, i) => (
              <p key={i} className="text-xs text-text-muted font-mono">
                {log}
              </p>
            ))}
          </div>
        </div>
      </Card>

      {/* Visualizations */}
      {result.success && renderVisualization(result)}
    </div>
  );

  return (
    <div className="h-screen flex flex-col">
      {/* Header */}
      <div className="border-b border-border-primary p-4 bg-background-card">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <CodeBracketIcon className="w-8 h-8 text-primary-500" />
            <div>
              <h1 className="heading-lg font-display font-bold text-primary-600">Portfolio Lab</h1>
              <p className="body-sm text-text-muted">Experiment with trading strategies in a safe environment</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value as 'javascript' | 'python')}
              className="px-3 py-2 bg-background-secondary border border-border-primary rounded-md text-text-primary font-mono text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            >
              <option value="javascript">JavaScript</option>
              <option value="python">Python</option>
            </select>
            
            <Button
              variant="primary"
              onClick={executeCode}
              loading={isExecuting}
              leftIcon={isExecuting ? <StopIcon className="w-4 h-4" /> : <PlayIcon className="w-4 h-4" />}
              elevated
            >
              {isExecuting ? 'Running...' : 'Run Code'}
            </Button>
          </div>
        </div>
      </div>

      <div className="flex-1 flex">
        {/* Main Content */}
        <div className="flex-1 flex flex-col">
          {/* Tabs */}
          <div className="border-b border-border-primary bg-background-secondary">
            <div className="flex space-x-1 p-2">
              {[
                { id: 'editor', label: 'Code Editor', icon: CodeBracketIcon },
                { id: 'results', label: 'Results', icon: ChartBarIcon },
                { id: 'templates', label: 'Templates', icon: DocumentTextIcon }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex items-center space-x-2 px-4 py-2 body-sm font-mono rounded-md transition-smooth ${
                    activeTab === tab.id
                      ? 'bg-primary-500 text-white shadow-primary'
                      : 'text-text-muted hover:text-text-primary hover:bg-background-elevated'
                  }`}
                >
                  <tab.icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Tab Content */}
          <div className="flex-1 overflow-hidden">
            {activeTab === 'editor' && (
              <div className="h-full p-4">
                <Card variant="elevated" padding="none" className="h-full">
                  <div className="h-full bg-navy-900 border border-border-primary rounded-xl">
                    <div className="p-3 border-b border-border-secondary flex items-center justify-between">
                      <span className="body-sm font-mono text-text-muted">
                        {selectedTemplate ? selectedTemplate.name : 'Untitled Strategy'}
                      </span>
                      <span className="text-xs font-mono text-text-muted">
                        {language.toUpperCase()}
                      </span>
                    </div>
                    <textarea
                      value={code}
                      onChange={(e) => setCode(e.target.value)}
                      placeholder={`// Write your ${language} strategy here...\n// You have access to financial utilities and market data\n\nconsole.log('Hello, Portfolio Lab!');`}
                      className="w-full h-full p-4 bg-transparent text-gray-300 font-mono text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary-500"
                      style={{ minHeight: 'calc(100% - 3rem)' }}
                    />
                  </div>
                </Card>
              </div>
            )}

            {activeTab === 'results' && (
              <div className="h-full p-4 overflow-y-auto">
                {executionResults.length > 0 ? (
                  <div>
                    <h3 className="heading-md font-display font-bold text-primary-600 mb-4">
                      Execution History
                    </h3>
                    {executionResults.map(renderExecutionResult)}
                  </div>
                ) : (
                  <div className="h-full flex items-center justify-center">
                    <div className="text-center space-y-4">
                      <ChartBarIcon className="w-16 h-16 text-text-muted mx-auto" />
                      <div>
                        <h3 className="heading-md font-display text-text-secondary">No Results Yet</h3>
                        <p className="body-sm text-text-muted">Run some code to see execution results</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'templates' && (
              <div className="h-full p-4 overflow-y-auto">
                <h3 className="heading-md font-display font-bold text-primary-600 mb-4">
                  Strategy Templates
                </h3>
                <div className="grid grid-cols-1 gap-4">
                  {SAMPLE_TEMPLATES.map((template) => (
                    <Card key={template.id} variant="elevated" padding="md" className="card-interactive">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-2">
                            <h4 className="font-display font-bold text-text-primary">{template.name}</h4>
                            <span className="px-2 py-1 bg-background-secondary text-xs font-mono text-text-muted rounded">
                              {template.language}
                            </span>
                            <span className="px-2 py-1 bg-primary-50 text-xs font-mono text-primary-600 rounded">
                              {template.category}
                            </span>
                          </div>
                          <p className="body-sm text-text-secondary mb-3">{template.description}</p>
                          <div className="bg-navy-900 p-3 rounded-md border border-border-secondary">
                            <pre className="text-xs text-text-muted font-mono overflow-hidden">
                              {template.code.split('\n').slice(0, 3).join('\n')}
                              {template.code.split('\n').length > 3 && '\n...'}
                            </pre>
                          </div>
                        </div>
                        <Button
                          variant="outline-primary"
                          size="sm"
                          onClick={() => loadTemplate(template)}
                        >
                          Load
                        </Button>
                      </div>
                    </Card>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Panel - Info */}
        <div className="w-80 border-l border-border-primary p-4 space-y-4 bg-background-secondary">
          {/* Execution Status */}
          <Card variant={isExecuting ? 'elevated' : 'default'} padding="md" className={isExecuting ? 'glow-primary' : ''}>
            <h3 className="heading-md font-display font-bold text-primary-600 mb-3">
              Execution Status
            </h3>
            {isExecuting ? (
              <div className="flex items-center space-x-2">
                <LoadingSpinner size="sm" />
                <span className="body-sm text-success-500 font-mono">Running code...</span>
              </div>
            ) : (
              <div className="space-y-2 body-sm">
                <div className="flex justify-between">
                  <span className="text-text-muted">Language:</span>
                  <span className="text-text-primary font-mono">{language.toUpperCase()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-muted">Lines:</span>
                  <span className="text-text-primary font-mono">{code.split('\n').length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-muted">Characters:</span>
                  <span className="text-text-primary font-mono">{code.length}</span>
                </div>
              </div>
            )}
          </Card>

          {/* Available Functions */}
          <Card variant="default" padding="md">
            <h3 className="heading-md font-display font-bold text-primary-600 mb-3">
              Available Functions
            </h3>
            <div className="space-y-2 body-sm">
              <div className="space-y-1">
                <p className="text-text-secondary font-mono">Financial Utils:</p>
                <ul className="text-xs text-text-muted space-y-1 ml-2">
                  <li>• calculateSharpeRatio()</li>
                  <li>• calculateVaR()</li>
                  <li>• calculateSMA()</li>
                  <li>• optimizePortfolio()</li>
                </ul>
              </div>
              <div className="space-y-1">
                <p className="text-text-secondary font-mono">Market Data:</p>
                <ul className="text-xs text-text-muted space-y-1 ml-2">
                  <li>• getStockPrice(symbol)</li>
                  <li>• getHistoricalData(symbol)</li>
                  <li>• getMarketData()</li>
                </ul>
              </div>
            </div>
          </Card>

          {/* Security Notice */}
          <Card variant="default" padding="md">
            <h3 className="heading-md font-display font-bold text-warning-500 mb-3">
              Security Notice
            </h3>
            <div className="space-y-2 text-xs text-text-muted">
              <p>Code runs in a secure sandbox environment with:</p>
              <ul className="space-y-1 ml-2">
                <li>• No file system access</li>
                <li>• No network access</li>
                <li>• Memory limits enforced</li>
                <li>• 30-second timeout</li>
              </ul>
            </div>
          </Card>

          {/* Quick Stats */}
          {executionResults.length > 0 && (
            <Card variant="elevated" padding="md" className="glow-primary">
              <h3 className="heading-md font-display font-bold text-primary-600 mb-3">
                Session Stats
              </h3>
              <div className="space-y-2 body-sm">
                <div className="flex justify-between">
                  <span className="text-text-muted">Executions:</span>
                  <span className="text-text-primary">{executionResults.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-muted">Success Rate:</span>
                  <span className="text-success-500">
                    {Math.round((executionResults.filter(r => r.success).length / executionResults.length) * 100)}%
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-muted">Avg Time:</span>
                  <span className="text-text-primary font-mono">
                    {(executionResults.reduce((sum, r) => sum + r.executionTime, 0) / executionResults.length).toFixed(1)}s
                  </span>
                </div>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}