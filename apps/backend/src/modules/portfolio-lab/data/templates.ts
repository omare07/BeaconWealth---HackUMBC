import { StrategyTemplate } from '../types/sandbox';

export const strategyTemplates: StrategyTemplate[] = [
  {
    id: 'simple-portfolio-return',
    name: 'Simple Portfolio Return Calculator',
    description: 'Calculate the total return of a simple portfolio with multiple positions',
    language: 'javascript',
    category: 'portfolio',
    difficulty: 'beginner',
    code: `// Simple Portfolio Return Calculator
const portfolio = [
  { symbol: 'AAPL', shares: 100, buyPrice: 120 },
  { symbol: 'GOOGL', shares: 50, buyPrice: 2500 },
  { symbol: 'MSFT', shares: 200, buyPrice: 250 }
];

// Get current prices
const currentPrices = {
  'AAPL': MarketData.getPrice('AAPL'),
  'GOOGL': MarketData.getPrice('GOOGL'),
  'MSFT': MarketData.getPrice('MSFT')
};

// Calculate portfolio value and return
let initialValue = 0;
let currentValue = 0;

portfolio.forEach(position => {
  const initialPositionValue = position.shares * position.buyPrice;
  const currentPositionValue = position.shares * currentPrices[position.symbol];
  
  initialValue += initialPositionValue;
  currentValue += currentPositionValue;
  
  console.log(\`\${position.symbol}: \${position.shares} shares\`);
  console.log(\`  Initial: $\${initialPositionValue.toFixed(2)}\`);
  console.log(\`  Current: $\${currentPositionValue.toFixed(2)}\`);
  console.log(\`  Return: \${((currentPositionValue - initialPositionValue) / initialPositionValue * 100).toFixed(2)}%\`);
});

const totalReturn = FinancialUtils.calculateReturn(initialValue, currentValue);
console.log(\`\\nPortfolio Summary:\`);
console.log(\`Initial Value: $\${initialValue.toFixed(2)}\`);
console.log(\`Current Value: $\${currentValue.toFixed(2)}\`);
console.log(\`Total Return: \${(totalReturn * 100).toFixed(2)}%\`);`,
    expectedOutput: 'Portfolio return calculation with individual position analysis',
    tags: ['portfolio', 'return', 'basic', 'stocks']
  },
  {
    id: 'sharpe-ratio-calculator',
    name: 'Sharpe Ratio Calculator',
    description: 'Calculate the Sharpe ratio for a series of returns to measure risk-adjusted performance',
    language: 'javascript',
    category: 'risk',
    difficulty: 'intermediate',
    code: `// Sharpe Ratio Calculator
const monthlyReturns = [
  0.02, -0.01, 0.03, 0.015, -0.005,
  0.025, 0.01, -0.02, 0.035, 0.008,
  0.012, 0.018
];

const riskFreeRate = 0.002; // 0.2% monthly risk-free rate

// Calculate Sharpe ratio
const sharpeRatio = FinancialUtils.calculateSharpeRatio(monthlyReturns, riskFreeRate);

// Calculate additional metrics
const avgReturn = monthlyReturns.reduce((sum, r) => sum + r, 0) / monthlyReturns.length;
const volatility = FinancialUtils.calculateVolatility(monthlyReturns);

console.log('Risk-Adjusted Performance Analysis:');
console.log(\`Average Monthly Return: \${(avgReturn * 100).toFixed(2)}%\`);
console.log(\`Monthly Volatility: \${(volatility * 100).toFixed(2)}%\`);
console.log(\`Risk-Free Rate: \${(riskFreeRate * 100).toFixed(2)}%\`);
console.log(\`Sharpe Ratio: \${sharpeRatio.toFixed(3)}\`);

// Interpretation
if (sharpeRatio > 1) {
  console.log('\\nInterpretation: Excellent risk-adjusted returns');
} else if (sharpeRatio > 0.5) {
  console.log('\\nInterpretation: Good risk-adjusted returns');
} else if (sharpeRatio > 0) {
  console.log('\\nInterpretation: Positive but modest risk-adjusted returns');
} else {
  console.log('\\nInterpretation: Poor risk-adjusted returns');
}`,
    expectedOutput: 'Sharpe ratio calculation with performance interpretation',
    tags: ['sharpe-ratio', 'risk', 'performance', 'analysis']
  },
  {
    id: 'portfolio-optimization-python',
    name: 'Portfolio Optimization (Python)',
    description: 'Basic portfolio optimization using Python with risk and return calculations',
    language: 'python',
    category: 'portfolio',
    difficulty: 'advanced',
    code: `# Portfolio Optimization Example
import math

# Stock data: [expected_return, volatility]
stocks = {
    'AAPL': [0.12, 0.20],
    'GOOGL': [0.15, 0.25],
    'MSFT': [0.10, 0.18],
    'TSLA': [0.18, 0.35]
}

def calculate_portfolio_metrics(weights, stocks):
    """Calculate portfolio expected return and risk"""
    symbols = list(stocks.keys())
    
    # Expected return
    expected_return = sum(weights[i] * stocks[symbols[i]][0] for i in range(len(symbols)))
    
    # Portfolio variance (simplified - assuming zero correlation)
    variance = sum(weights[i] ** 2 * stocks[symbols[i]][1] ** 2 for i in range(len(symbols)))
    portfolio_risk = math.sqrt(variance)
    
    sharpe_ratio = (expected_return - 0.02) / portfolio_risk  # 2% risk-free rate
    
    return expected_return, portfolio_risk, sharpe_ratio

# Test different allocations
allocations = [
    [0.25, 0.25, 0.25, 0.25],  # Equal weight
    [0.4, 0.3, 0.2, 0.1],      # Conservative
    [0.2, 0.2, 0.4, 0.2],      # Moderate
    [0.1, 0.2, 0.3, 0.4]       # Aggressive
]

allocation_names = ['Equal Weight', 'Conservative', 'Moderate', 'Aggressive']

print("Portfolio Optimization Analysis:")
print("=" * 50)

best_sharpe = -999
best_allocation = None
best_name = ""

for i, weights in enumerate(allocations):
    expected_return, risk, sharpe = calculate_portfolio_metrics(weights, stocks)
    
    print(f"\\n{allocation_names[i]} Portfolio:")
    print(f"  Expected Return: {expected_return:.2%}")
    print(f"  Risk (Volatility): {risk:.2%}")
    print(f"  Sharpe Ratio: {sharpe:.3f}")
    
    if sharpe > best_sharpe:
        best_sharpe = sharpe
        best_allocation = weights
        best_name = allocation_names[i]

print(f"\\nOptimal Portfolio: {best_name}")
print(f"Best Sharpe Ratio: {best_sharpe:.3f}")`,
    expectedOutput: 'Portfolio optimization analysis with risk-return metrics',
    tags: ['optimization', 'portfolio', 'sharpe-ratio', 'risk-return', 'python']
  },
  {
    id: 'volatility-analysis',
    name: 'Volatility Analysis',
    description: 'Analyze historical volatility and calculate various risk metrics',
    language: 'javascript',
    category: 'risk',
    difficulty: 'intermediate',
    code: `// Volatility Analysis
const dailyReturns = [
  0.012, -0.008, 0.015, 0.003, -0.012,
  0.018, -0.005, 0.009, -0.015, 0.022,
  0.007, -0.011, 0.014, 0.001, -0.009,
  0.016, -0.003, 0.011, -0.007, 0.019
];

// Calculate volatility
const volatility = FinancialUtils.calculateVolatility(dailyReturns);
const annualizedVol = volatility * Math.sqrt(252); // 252 trading days

console.log('Volatility Analysis Results:');
console.log(\`Daily Volatility: \${(volatility * 100).toFixed(2)}%\`);
console.log(\`Annualized Volatility: \${(annualizedVol * 100).toFixed(2)}%\`);

// Risk assessment
if (annualizedVol < 0.15) {
  console.log('\\nRisk Assessment: Low volatility asset');
} else if (annualizedVol < 0.25) {
  console.log('\\nRisk Assessment: Moderate volatility asset');
} else {
  console.log('\\nRisk Assessment: High volatility asset');
}`,
    expectedOutput: 'Comprehensive volatility analysis with risk metrics',
    tags: ['volatility', 'risk', 'analysis']
  },
  {
    id: 'compound-growth-calculator',
    name: 'Compound Growth Calculator',
    description: 'Calculate compound growth and future value projections',
    language: 'javascript',
    category: 'analysis',
    difficulty: 'beginner',
    code: `// Compound Growth Calculator
const initialInvestment = 10000;
const monthlyContribution = 500;
const annualReturn = 0.08; // 8% annual return
const years = 10;

// Calculate compound growth
const monthlyRate = annualReturn / 12;
const months = years * 12;

let futureValue = initialInvestment;

for (let month = 1; month <= months; month++) {
  futureValue *= (1 + monthlyRate);
  futureValue += monthlyContribution;
}

const totalContributions = initialInvestment + (monthlyContribution * 12 * years);
const totalGrowth = futureValue - totalContributions;

console.log('Compound Growth Analysis:');
console.log(\`Initial Investment: $\${initialInvestment.toLocaleString()}\`);
console.log(\`Monthly Contribution: $\${monthlyContribution.toLocaleString()}\`);
console.log(\`Annual Return Rate: \${(annualReturn * 100).toFixed(1)}%\`);
console.log(\`Investment Period: \${years} years\`);
console.log(\`Total Contributions: $\${totalContributions.toLocaleString()}\`);
console.log(\`Final Value: $\${Math.round(futureValue).toLocaleString()}\`);
console.log(\`Total Growth: $\${Math.round(totalGrowth).toLocaleString()}\`);`,
    expectedOutput: 'Compound growth projections with year-by-year breakdown',
    tags: ['compound-growth', 'investment', 'projections', 'savings']
  }
];