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
    id: 'moving-average-strategy',
    name: 'Simple Moving Average Strategy',
    description: 'Implement a basic moving average crossover trading strategy',
    language: 'javascript',
    category: 'backtesting',
    difficulty: 'intermediate',
    code: `// Simple Moving Average Strategy
const prices = [
  100, 102, 101, 105, 107, 106, 108, 110, 109, 112,
  115, 113, 116, 118, 117, 120, 122, 121, 125, 127
];

function calculateSMA(data, period) {
  const sma = [];
  for (let i = period - 1; i < data.length; i++) {
    const sum = data.slice(i - period + 1, i + 1).reduce((a, b) => a + b, 0);
    sma.push(sum / period);
  }
  return sma;
}

// Calculate moving averages
const shortMA = calculateSMA(prices, 5);  // 5-period MA
const longMA = calculateSMA(prices, 10);  // 10-period MA

// Generate signals
const signals = [];
let position = 'none'; // 'long', 'short', 'none'

for (let i = 1; i < Math.min(shortMA.length, longMA.length); i++) {
  const prevShort = shortMA[i - 1];
  const prevLong = longMA[i - 1];
  const currShort = shortMA[i];
  const currLong = longMA[i];
  
  // Golden cross (bullish signal)
  if (prevShort <= prevLong && currShort > currLong && position !== 'long') {
    signals.push({
      day: i + 10, // Adjust for MA calculation offset
      signal: 'BUY',
      price: prices[i + 9],
      shortMA: currShort.toFixed(2),
      longMA: currLong.toFixed(2)
    });
    position = 'long';
  }
  
  // Death cross (bearish signal)
  if (prevShort >= prevLong && currShort < currLong && position !== 'short') {
    signals.push({
      day: i + 10,
      signal: 'SELL',
      price: prices[i + 9],
      shortMA: currShort.toFixed(2),
      longMA: currLong.toFixed(2)
    });
    position = 'short';
  }
}

console.log('Moving Average Strategy Results:');
console.log(\`Total signals generated: \${signals.length}\`);
console.log('\\nSignal Details:');
signals.forEach(signal => {
  console.log(\`Day \${signal.day}: \${signal.signal} at $\${signal.price} (MA5: \${signal.shortMA}, MA10: \${signal.longMA})\`);
});`,
    expectedOutput: 'Moving average crossover signals with buy/sell recommendations',
    tags: ['moving-average', 'strategy', 'signals', 'technical-analysis']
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

# Correlation matrix (simplified)
correlations = {
    ('AAPL', 'GOOGL'): 0.6,
    ('AAPL', 'MSFT'): 0.7,
    ('AAPL', 'TSLA'): 0.4,
    ('GOOGL', 'MSFT'): 0.5,
    ('GOOGL', 'TSLA'): 0.3,
    ('MSFT', 'TSLA'): 0.2
}

def calculate_portfolio_metrics(weights, stocks, correlations):
    """Calculate portfolio expected return and risk"""
    symbols = list(stocks.keys())
    
    # Expected return
    expected_return = sum(weights[i] * stocks[symbols[i]][0] for i in range(len(symbols)))
    
    # Portfolio variance calculation
    variance = 0
    for i in range(len(symbols)):
        for j in range(len(symbols)):
            if i == j:
                # Diagonal elements (individual stock variance)
                variance += weights[i] * weights[j] * (stocks[symbols[i]][1] ** 2)
            else:
                # Off-diagonal elements (covariance)
                corr_key = tuple(sorted([symbols[i], symbols[j]]))
                correlation = correlations.get(corr_key, 0)
                covariance = correlation * stocks[symbols[i]][1] * stocks[symbols[j]][1]
                variance += weights[i] * weights[j] * covariance
    
    portfolio_risk = math.sqrt(variance)
    sharpe_ratio = (expected_return - 0.02) / portfolio_risk  # Assuming 2% risk-free rate
    
    return expected_return, portfolio_risk, sharpe_ratio

# Test different portfolio allocations
allocations = [
    [0.25, 0.25, 0.25, 0.25],  # Equal weight
    [0.4, 0.3, 0.2, 0.1],      # Conservative (more AAPL, MSFT)
    [0.2, 0.2, 0.4, 0.2],      # Moderate (more MSFT)
    [0.1, 0.2, 0.3, 0.4]       # Aggressive (more TSLA)
]

allocation_names = ['Equal Weight', 'Conservative', 'Moderate', 'Aggressive']

print("Portfolio Optimization Analysis:")
print("=" * 50)

best_sharpe = -999
best_allocation = None
best_name = ""

for i, weights in enumerate(allocations):
    expected_return, risk, sharpe = calculate_portfolio_metrics(weights, stocks, correlations)
    
    print(f"\\n{allocation_names[i]} Portfolio:")
    print(f"  Expected Return: {expected_return:.2%}")
    print(f"  Risk (Volatility): {risk:.2%}")
    print(f"  Sharpe Ratio: {sharpe:.3f}")
    
    # Track best Sharpe ratio
    if sharpe > best_sharpe:
        best_sharpe = sharpe
        best_allocation = weights
        best_name = allocation_names[i]

print(f"\\nOptimal Portfolio: {best_name}")
print(f"Best Sharpe Ratio: {best_sharpe:.3f}")
symbols = list(stocks.keys())
for i, weight in enumerate(best_allocation):
    print(f"  {symbols[i]}: {weight:.1%}")`,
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

// Calculate various volatility measures
const volatility = FinancialUtils.calculateVolatility(dailyReturns);
const annualizedVol = volatility * Math.sqrt(252); // 252 trading days

// Calculate Value at Risk (VaR) - simplified
function calculateVaR(returns, confidence = 0.95) {
  const sortedReturns = [...returns].sort((a, b) => a - b);
  const index = Math.floor((1 - confidence) * sortedReturns.length);
  return sortedReturns[index];
}

const var95 = calculateVaR(dailyReturns, 0.95);
const var99 = calculateVaR(dailyReturns, 0.99);

// Calculate maximum drawdown
function calculateMaxDrawdown(returns) {
  let peak = 1;
  let maxDrawdown = 0;
  let currentValue = 1;
  
  returns.forEach(ret => {
    currentValue *= (1 + ret);
    if (currentValue > peak) {
      peak = currentValue;
    }
    const drawdown = (peak - currentValue) / peak;
    if (drawdown > maxDrawdown) {
      maxDrawdown = drawdown;
    }
  });
  
  return maxDrawdown;
}

const maxDrawdown = calculateMaxDrawdown(dailyReturns);

// Calculate upside/downside volatility
const positiveReturns = dailyReturns.filter(r => r > 0);
const negativeReturns = dailyReturns.filter(r => r < 0);

const upsideVol = positiveReturns.length > 0 ? 
  FinancialUtils.calculateVolatility(positiveReturns) : 0;
const downsideVol = negativeReturns.length > 0 ? 
  FinancialUtils.calculateVolatility(negativeReturns) : 0;

console.log('Volatility Analysis Results:');
console.log('=' * 40);
console.log(\`Daily Volatility: \${(volatility * 100).toFixed(2)}%\`);
console.log(\`Annualized Volatility: \${(annualizedVol * 100).toFixed(2)}%\`);
console.log(\`\\nRisk Metrics:\`);
console.log(\`VaR (95%): \${(var95 * 100).toFixed(2)}%\`);
console.log(\`VaR (99%): \${(var99 * 100).toFixed(2)}%\`);
console.log(\`Maximum Drawdown: \${(maxDrawdown * 100).toFixed(2)}%\`);
console.log(\`\\nDirectional Volatility:\`);
console.log(\`Upside Volatility: \${(upsideVol * 100).toFixed(2)}%\`);
console.log(\`Downside Volatility: \${(downsideVol * 100).toFixed(2)}%\`);

// Risk assessment
if (annualizedVol < 0.15) {
  console.log('\\nRisk Assessment: Low volatility asset');
} else if (annualizedVol < 0.25) {
  console.log('\\nRisk Assessment: Moderate volatility asset');
} else {
  console.log('\\nRisk Assessment: High volatility asset');
}`,
    expectedOutput: 'Comprehensive volatility analysis with risk metrics',
    tags: ['volatility', 'risk', 'var', 'drawdown', 'analysis']
  },
  {
    id: 'correlation-analysis-python',
    name: 'Correlation Analysis (Python)',
    description: 'Analyze correlations between different assets for diversification insights',
    language: 'python',
    category: 'analysis',
    difficulty: 'intermediate',
    code: `# Correlation Analysis for Portfolio Diversification
import math

# Simulated price data for different assets
price_data = {
    'AAPL': [150, 152, 149, 155, 158, 156, 160, 162, 159, 165],
    'GOOGL': [2800, 2820, 2790, 2850, 2880, 2860, 2900, 2920, 2890, 2950],
    'BONDS': [100, 100.2, 100.5, 100.1, 99.8, 100.3, 100.6, 100.4, 100.7, 100.9],
    'GOLD': [1800, 1820, 1790, 1830, 1810, 1840, 1820, 1850, 1830, 1860]
}

def calculate_returns(prices):
    """Calculate daily returns from price series"""
    returns = []
    for i in range(1, len(prices)):
        ret = (prices[i] - prices[i-1]) / prices[i-1]
        returns.append(ret)
    return returns

def calculate_correlation(returns1, returns2):
    """Calculate correlation coefficient between two return series"""
    n = len(returns1)
    if n != len(returns2) or n == 0:
        return 0
    
    mean1 = sum(returns1) / n
    mean2 = sum(returns2) / n
    
    numerator = sum((returns1[i] - mean1) * (returns2[i] - mean2) for i in range(n))
    
    sum_sq1 = sum((returns1[i] - mean1) ** 2 for i in range(n))
    sum_sq2 = sum((returns2[i] - mean2) ** 2 for i in range(n))
    
    denominator = math.sqrt(sum_sq1 * sum_sq2)
    
    return numerator / denominator if denominator != 0 else 0

# Calculate returns for each asset
returns_data = {}
for asset, prices in price_data.items():
    returns_data[asset] = calculate_returns(prices)

# Calculate correlation matrix
assets = list(returns_data.keys())
print("Correlation Matrix:")
print("=" * 50)

# Print header
print(f"{'Asset':<8}", end="")
for asset in assets:
    print(f"{asset:<8}", end="")
print()

# Print correlation matrix
for i, asset1 in enumerate(assets):
    print(f"{asset1:<8}", end="")
    for j, asset2 in enumerate(assets):
        if i == j:
            corr = 1.0
        else:
            corr = calculate_correlation(returns_data[asset1], returns_data[asset2])
        print(f"{corr:<8.3f}", end="")
    print()

# Diversification insights
print("\\nDiversification Insights:")
print("-" * 30)

high_corr_pairs = []
low_corr_pairs = []

for i, asset1 in enumerate(assets):
    for j, asset2 in enumerate(assets[i+1:], i+1):
        corr = calculate_correlation(returns_data[asset1], returns_data[asset2])
        if corr > 0.7:
            high_corr_pairs.append((asset1, asset2, corr))
        elif corr < 0.3:
            low_corr_pairs.append((asset1, asset2, corr))

print("High Correlation Pairs (>0.7):")
for asset1, asset2, corr in high_corr_pairs:
    print(f"  {asset1} - {asset2}: {corr:.3f}")

print("\\nLow Correlation Pairs (<0.3):")
for asset1, asset2, corr in low_corr_pairs:
    print(f"  {asset1} - {asset2}: {corr:.3f}")

print("\\nRecommendation:")
if len(low_corr_pairs) > 0:
    print("Good diversification opportunities exist with low correlation pairs.")
else:
    print("Consider adding more uncorrelated assets for better diversification.")`,
    expectedOutput: 'Correlation matrix with diversification recommendations',
    tags: ['correlation', 'diversification', 'analysis', 'python', 'portfolio']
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

// Calculate compound growth with regular contributions
function calculateCompoundGrowthWithContributions(initial, monthly, rate, years) {
  const monthlyRate = rate / 12;
  const months = years * 12;
  
  let futureValue = initial;
  const yearlyValues = [initial];
  
  for (let month = 1; month <= months; month++) {
    // Apply monthly return to current value
    futureValue *= (1 + monthlyRate);
    // Add monthly contribution
    futureValue += monthly;
    
    // Store yearly values
    if (month % 12 === 0) {
      yearlyValues.push(futureValue);
    }
  }
  
  return { futureValue, yearlyValues };
}

const result = calculateCompoundGrowthWithContributions(
  initialInvestment, 
  monthlyContribution, 
  annualReturn, 
  years
);

// Calculate total contributions
const totalContributions = initialInvestment + (monthlyContribution * 12 * years);
const totalGrowth = result.futureValue - totalContributions;
const effectiveRate = FinancialUtils.calculateCompoundReturn(
  totalGrowth / totalContributions, 
  1
);

console.log('Compound Growth Analysis:');
console.log('=' * 40);
console.log(\`Initial Investment: $\${initialInvestment.toLocaleString()}\`);
console.log(\`Monthly Contribution: $\${monthlyContribution.toLocaleString()}\`);
console.log(\`Annual Return Rate: \${(annualReturn * 100).toFixed(1)}%\`);
console.log(\`Investment Period: \${years} years\`);
console.log();
console.log(\`Total Contributions: $\${totalContributions.toLocaleString()}\`);
console.log(\`Final Value: $\${Math.round(result.futureValue).toLocaleString()}\`);
console.log(\`Total Growth: $\${Math.round(totalGrowth).toLocaleString()}\`);
console.log(\`Effective Return: \${(effectiveRate * 100).toFixed(1)}%\`);

console.log('\\nYear-by-Year Progression:');
result.yearlyValues.forEach((value, index) => {
  if (index === 0) {
    console.log(\`Year 0: $\${Math.round(value).toLocaleString()}\`);
  } else {
    const yearlyGrowth = value - result.yearlyValues[index - 1] - (monthlyContribution * 12);
    console.log(\`Year \${index}: $\${Math.round(value).toLocaleString()} (Growth: $\${Math.round(yearlyGrowth).toLocaleString()})\`);
  }
});`,
    expectedOutput: 'Compound growth projections with year-by-year breakdown',
    tags: ['compound-growth', 'investment', 'projections', 'savings']
  },
  {
    id: 'risk-parity-python',
    name: 'Risk Parity Portfolio (Python)',
    description: 'Implement a risk parity portfolio allocation strategy',
    language: 'python',
    category: 'portfolio',
    difficulty: 'advanced',
    code: `# Risk Parity Portfolio Implementation
import math

# Asset data: [expected_return, volatility, allocation]
assets = {
    'Stocks': {'return': 0.10, 'volatility': 0.16},
    'Bonds': {'return': 0.04, 'volatility': 0.05},
    'REITs': {'return': 0.08, 'volatility': 0.12},
    'Commodities': {'return': 0.06, 'volatility': 0.20}
}

def calculate_risk_parity_weights(assets):
    """Calculate risk parity weights (equal risk contribution)"""
    # In risk parity, weight is inversely proportional to volatility
    inv_vol = {}
    total_inv_vol = 0
    
    for asset, data in assets.items():
        inv_vol[asset] = 1 / data['volatility']
        total_inv_vol += inv_vol[asset]
    
    # Normalize to get weights
    weights = {}
    for asset in assets:
        weights[asset] = inv_vol[asset] / total_inv_vol
    
    return weights

def calculate_portfolio_stats(assets, weights):
    """Calculate portfolio statistics"""
    portfolio_return = 0
    portfolio_variance = 0
    
    # Calculate expected return
    for asset, data in assets.items():
        portfolio_return += weights[asset] * data['return']
    
    # Calculate portfolio variance (assuming zero correlation for simplicity)
    for asset, data in assets.items():
        portfolio_variance += (weights[asset] ** 2) * (data['volatility'] ** 2)
    
    portfolio_volatility = math.sqrt(portfolio_variance)
    sharpe_ratio = (portfolio_return - 0.02) / portfolio_volatility  # 2% risk-free rate
    
    return portfolio_return, portfolio_volatility, sharpe_ratio

# Calculate risk parity weights
rp_weights = calculate_risk_parity_weights(assets)

# Calculate equal weight allocation for comparison
equal_weights = {asset: 0.25 for asset in assets}

# Calculate statistics for both approaches
rp_return, rp_vol, rp_sharpe = calculate_portfolio_stats(assets, rp_weights)
eq_return, eq_vol, eq_sharpe = calculate_portfolio_stats(assets, equal_weights)

print("Risk Parity vs Equal Weight Portfolio Analysis:")
print("=" * 55)

print("\\nAsset Characteristics:")
for asset, data in assets.items():
    print(f"{asset:<12}: Return {data['return']:.1%}, Volatility {data['volatility']:.1%}")

print("\\nRisk Parity Portfolio:")
print("-" * 25)
for asset, weight in rp_weights.items():
    risk_contrib = weight * assets[asset]['volatility']
    print(f"{asset:<12}: {weight:.1%} (Risk Contrib: {risk_contrib:.3f})")

print(f"\\nPortfolio Return: {rp_return:.2%}")
print(f"Portfolio Volatility: {rp_vol:.2%}")
print(f"Sharpe Ratio: {rp_sharpe:.3f}")

print("\\nEqual Weight Portfolio:")
print("-" * 25)
for asset, weight in equal_weights.items():
    risk_contrib = weight * assets[asset]['volatility']
    print(f"{asset:<12}: {weight:.1%} (Risk Contrib: {risk_contrib:.3f})")

print(f"\\nPortfolio Return: {eq_return:.2%}")
print(f"Portfolio Volatility: {eq_vol:.2%}")
print(f"Sharpe Ratio: {eq_sharpe:.3f}")

print("\\nComparison:")
print("-" * 15)
print(f"Risk Parity Advantage:")
print(f"  Lower Volatility: {((eq_vol - rp_vol) * 100):.2f} percentage points")
print(f"  Sharpe Difference: {(rp_sharpe - eq_sharpe):.3f}")`,
    expectedOutput: 'Risk parity portfolio allocation with performance comparison',
    tags: ['risk-parity', 'allocation', 'portfolio', 'python', 'advanced']
  }
];

export function getTemplateById(id: string): StrategyTemplate | undefined {
  return strategyTemplates.find(template => template.id === id);
}

export function getTemplatesByCategory(category: string): StrategyTemplate[] {
  return strategyTemplates.filter(template => template.category === category);
}

export function getTemplatesByLanguage(language: 'javascript' | 'python'): StrategyTemplate[] {
  return strategyTemplates.filter(template => template.language === language);
}

export function getTemplatesByDifficulty(difficulty: 'beginner' | 'intermediate' | 'advanced'): StrategyTemplate[] {
  return strategyTemplates.filter(template => template.difficulty === difficulty);
}

export function searchTemplates(query: string): StrategyTemplate[] {
  const lowerQuery = query.toLowerCase();
  return strategyTemplates.filter(template => 
    template.name.toLowerCase().includes(lowerQuery) ||
    template.description.toLowerCase().includes(lowerQuery) ||
    template.tags.some(tag => tag.toLowerCase().includes(lowerQuery))
  );
}