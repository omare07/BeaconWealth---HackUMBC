import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ChatBubbleLeftRightIcon,
  MagnifyingGlassIcon,
  CalculatorIcon,
  CodeBracketIcon,
  TrophyIcon,
  ChartBarIcon,
  CurrencyDollarIcon,
  AcademicCapIcon,
} from '@heroicons/react/24/outline';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar, Legend } from 'recharts';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import {
  TRowePriceColors,
  ChartTheme,
  getSeriesColor,
  getPerformanceColor,
  formatCurrency,
  formatPercentage,
  ChartHeights
} from '../constants/chartTheme';

const modules = [
  {
    name: 'AI Tutor',
    description: 'Get personalized financial education with our AI-powered tutor',
    icon: ChatBubbleLeftRightIcon,
    href: '/dashboard/tutor',
    color: 'primary-500',
    bgColor: 'primary-50',
    features: ['Personalized Learning', 'Interactive Q&A', 'Progress Tracking'],
  },
  {
    name: 'Stock Explorer',
    description: 'Research and analyze stocks with real-time data and charts',
    icon: MagnifyingGlassIcon,
    href: '/dashboard/explorer',
    color: 'primary-600',
    bgColor: 'primary-50',
    features: ['Real-time Data', 'Technical Analysis', 'Watchlists'],
  },
  {
    name: 'Retirement Simulator',
    description: 'Plan your retirement with advanced financial modeling',
    icon: CalculatorIcon,
    href: '/dashboard/simulator',
    color: 'gold-500',
    bgColor: 'gold-50',
    features: ['Scenario Planning', 'Monte Carlo', 'Goal Tracking'],
  },
  {
    name: 'Portfolio Lab',
    description: 'Code and backtest investment strategies in a sandbox environment',
    icon: CodeBracketIcon,
    href: '/dashboard/portfolio-lab',
    color: 'navy-600',
    bgColor: 'navy-50',
    features: ['Code Editor', 'Backtesting', 'Data Access'],
  },
  {
    name: 'Quiz Arena',
    description: 'Test your knowledge in multiplayer financial quiz battles',
    icon: TrophyIcon,
    href: '/dashboard/quiz-arena',
    color: 'success-500',
    bgColor: 'success-50',
    features: ['Multiplayer', 'Leaderboards', 'Achievements'],
  },
];

const quickStats = [
  { label: 'Portfolio Value', value: '$125,430', change: '+2.4%', positive: true },
  { label: 'Monthly Savings', value: '$2,500', change: '+$200', positive: true },
  { label: 'Learning Progress', value: '68%', change: '+12%', positive: true },
  { label: 'Quiz Ranking', value: '#47', change: '+5', positive: true },
];

// Mock portfolio data for charts with better formatting
const portfolioPerformanceData = [
  { month: 'Jan 2024', Portfolio: 118500, 'S&P 500': 115000 },
  { month: 'Feb 2024', Portfolio: 121200, 'S&P 500': 117500 },
  { month: 'Mar 2024', Portfolio: 119800, 'S&P 500': 119000 },
  { month: 'Apr 2024', Portfolio: 123400, 'S&P 500': 121200 },
  { month: 'May 2024', Portfolio: 125430, 'S&P 500': 123800 },
];

const assetAllocationData = [
  { name: 'Stocks', value: 70, amount: 87801, color: TRowePriceColors.primary.blue },
  { name: 'Bonds', value: 20, amount: 25086, color: TRowePriceColors.gold.primary },
  { name: 'Real Estate', value: 7, amount: 8780, color: TRowePriceColors.chart.positive },
  { name: 'Cash', value: 3, amount: 3763, color: TRowePriceColors.gray[500] },
];

const monthlyContributionsData = [
  { month: 'Jan', 'Actual Contributions': 2300, 'Target': 2500 },
  { month: 'Feb', 'Actual Contributions': 2500, 'Target': 2500 },
  { month: 'Mar', 'Actual Contributions': 2200, 'Target': 2500 },
  { month: 'Apr', 'Actual Contributions': 2700, 'Target': 2500 },
  { month: 'May', 'Actual Contributions': 2500, 'Target': 2500 },
];

// Custom tooltip formatter for legacy compatibility
const formatCurrencyLegacy = (value: number) => `$${value.toLocaleString()}`;
const formatPercentageLegacy = (value: number) => `${value}%`;

export default function DashboardPage() {
  const navigate = useNavigate();

  return (
    <div className="p-6 space-y-8">
      {/* Welcome Header */}
      <div className="text-center space-y-4">
        <h1 className="display-xl font-display font-bold text-primary-600">
          Welcome to BeaconWealth
        </h1>
        <p className="body-lg text-text-secondary max-w-2xl mx-auto">
          Your comprehensive platform for financial education, analysis, and portfolio management.
          Choose a module below to get started.
        </p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {quickStats.map((stat, index) => (
          <div key={stat.label} className="card-elevated p-6 hover-lift">
            <div className="flex items-center justify-between">
              <div>
                <p className="body-sm text-text-muted font-mono">{stat.label}</p>
                <p className="financial-medium text-text-primary">{stat.value}</p>
                <p className={`body-sm font-mono ${stat.positive ? 'text-success-500' : 'text-error-500'}`}>
                  {stat.change}
                </p>
              </div>
              <div className="w-12 h-12 bg-primary-50 rounded-lg flex items-center justify-center">
                <ChartBarIcon className="w-6 h-6 text-primary-500" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Portfolio Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Portfolio Performance Chart */}
        <Card variant="elevated" padding="md">
          <h3 className="heading-md font-display font-bold text-text-primary mb-4">
            Portfolio Performance
          </h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={portfolioPerformanceData} margin={{ top: 24, right: 32, left: 48, bottom: 64 }}>
                <CartesianGrid
                  strokeDasharray={ChartTheme.grid.strokeDasharray}
                  stroke={ChartTheme.grid.stroke}
                  strokeWidth={ChartTheme.grid.strokeWidth}
                  opacity={ChartTheme.grid.opacity}
                />
                <XAxis
                  dataKey="month"
                  stroke={ChartTheme.axis.stroke}
                  fontSize={ChartTheme.axis.fontSize}
                  fontWeight={ChartTheme.axis.fontWeight}
                  tick={{ fill: ChartTheme.axis.tick.fill, fontSize: ChartTheme.axis.tick.fontSize }}
                  angle={-45}
                  textAnchor="end"
                  height={64}
                />
                <YAxis
                  stroke={ChartTheme.axis.stroke}
                  fontSize={ChartTheme.axis.fontSize}
                  fontWeight={ChartTheme.axis.fontWeight}
                  tick={{ fill: ChartTheme.axis.tick.fill, fontSize: ChartTheme.axis.tick.fontSize }}
                  tickFormatter={(value) => `$${(value / 1000).toFixed(0)}K`}
                  label={{
                    value: 'Portfolio Value',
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
                  formatter={(value: number, name: string) => [formatCurrency(value), name]}
                  labelStyle={{ color: TRowePriceColors.chart.textMuted }}
                />
                <Legend
                  wrapperStyle={ChartTheme.legend.wrapperStyle}
                  iconType="line"
                />
                <Line
                  type="monotone"
                  dataKey="Portfolio"
                  stroke={TRowePriceColors.primary.blue}
                  strokeWidth={ChartTheme.line.strokeWidth}
                  dot={{
                    fill: ChartTheme.line.dot.fill,
                    stroke: TRowePriceColors.primary.blue,
                    strokeWidth: ChartTheme.line.dot.strokeWidth,
                    r: ChartTheme.line.dot.r
                  }}
                  activeDot={{
                    fill: ChartTheme.line.activeDot.fill,
                    stroke: TRowePriceColors.primary.blue,
                    strokeWidth: ChartTheme.line.activeDot.strokeWidth,
                    r: ChartTheme.line.activeDot.r
                  }}
                  name="My Portfolio"
                />
                <Line
                  type="monotone"
                  dataKey="S&P 500"
                  stroke={TRowePriceColors.gray[500]}
                  strokeWidth={2}
                  strokeDasharray="6 4"
                  dot={{
                    fill: ChartTheme.line.dot.fill,
                    stroke: TRowePriceColors.gray[500],
                    strokeWidth: ChartTheme.line.dot.strokeWidth,
                    r: 3
                  }}
                  activeDot={{
                    fill: ChartTheme.line.activeDot.fill,
                    stroke: TRowePriceColors.gray[500],
                    strokeWidth: ChartTheme.line.activeDot.strokeWidth,
                    r: 4
                  }}
                  name="S&P 500 Benchmark"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Asset Allocation Chart */}
        <Card variant="elevated" padding="md">
          <h3 className="heading-md font-display font-bold text-text-primary mb-4">
            Asset Allocation
          </h3>
          <div className="h-80 flex items-center">
            <div className="w-1/2 h-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart width={400} height={320}>
                  <Pie
                    data={assetAllocationData}
                    cx="50%"
                    cy="50%"
                    innerRadius={40}
                    outerRadius={100}
                    paddingAngle={2}
                    cornerRadius={4}
                    dataKey="value"
                    label={({ name, value }) => `${name}: ${value}%`}
                    labelLine={false}
                  >
                    {assetAllocationData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      border: '1px solid #E2E8F0',
                      borderRadius: '8px',
                      color: '#0F172A',
                      fontSize: '12px',
                      fontWeight: '500',
                      padding: '12px',
                      boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)'
                    }}
                    formatter={(value: number, name: string, props: any) => [
                      `${value}% (${formatCurrency(props.payload.amount)})`,
                      props.payload.name
                    ]}
                  />
                  <Legend
                    verticalAlign="bottom"
                    height={40}
                    iconType="circle"
                    wrapperStyle={{
                      fontSize: '11px',
                      fontWeight: '500',
                      color: '#475569'
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="w-1/2 space-y-4 pl-4">
              <h4 className="text-sm font-mono text-text-secondary mb-3">Allocation Details</h4>
              {assetAllocationData.map((item, index) => (
                <div key={index} className="flex items-center justify-between p-2 bg-background-secondary rounded">
                  <div className="flex items-center space-x-3">
                    <div
                      className="w-4 h-4 rounded-full"
                      style={{ backgroundColor: item.color }}
                    ></div>
                    <span className="text-sm text-text-primary font-medium">{item.name}</span>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-mono text-text-primary">{item.value}%</p>
                    <p className="text-xs text-text-muted">{formatCurrency(item.amount)}</p>
                  </div>
                </div>
              ))}
              <div className="pt-2 border-t border-border-primary">
                <div className="flex justify-between text-sm">
                  <span className="text-text-muted">Total Portfolio:</span>
                  <span className="text-text-primary font-mono">{formatCurrency(assetAllocationData.reduce((sum, item) => sum + item.amount, 0))}</span>
                </div>
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Monthly Contributions Chart */}
      <Card variant="default" padding="md">
        <h3 className="heading-md font-display font-bold text-text-primary mb-4">
          Monthly Contributions vs Target
        </h3>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={monthlyContributionsData} margin={{ top: 24, right: 32, left: 48, bottom: 48 }}>
              <CartesianGrid
                strokeDasharray={ChartTheme.grid.strokeDasharray}
                stroke={ChartTheme.grid.stroke}
                strokeWidth={ChartTheme.grid.strokeWidth}
                opacity={ChartTheme.grid.opacity}
              />
              <XAxis
                dataKey="month"
                stroke={ChartTheme.axis.stroke}
                fontSize={ChartTheme.axis.fontSize}
                fontWeight={ChartTheme.axis.fontWeight}
                tick={{ fill: ChartTheme.axis.tick.fill, fontSize: ChartTheme.axis.tick.fontSize }}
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
                fontSize={ChartTheme.axis.fontSize}
                fontWeight={ChartTheme.axis.fontWeight}
                tick={{ fill: ChartTheme.axis.tick.fill, fontSize: ChartTheme.axis.tick.fontSize }}
                tickFormatter={(value) => `$${(value / 1000).toFixed(1)}K`}
                label={{
                  value: 'Amount ($)',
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
                formatter={(value: number, name: string) => [formatCurrency(value), name]}
                labelStyle={{ color: TRowePriceColors.chart.textMuted }}
              />
              <Legend
                wrapperStyle={ChartTheme.legend.wrapperStyle}
              />
              <Bar
                dataKey="Target"
                fill={TRowePriceColors.gray[400]}
                radius={ChartTheme.bar.radius}
                name="Monthly Target"
              />
              <Bar
                dataKey="Actual Contributions"
                fill={TRowePriceColors.gold.primary}
                radius={ChartTheme.bar.radius}
                name="Actual Contributions"
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {/* Module Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {modules.map((module, index) => (
          <div
            key={module.name}
            className="card-elevated group hover:border-primary-500 cursor-pointer transition-all duration-300 hover:transform hover:-translate-y-1 p-6"
            onClick={() => navigate(module.href)}
          >
            <div className="flex items-start space-x-4">
              <div className={`w-12 h-12 bg-${module.color} bg-opacity-20 rounded-lg flex items-center justify-center group-hover:bg-opacity-30 transition-all duration-300`}>
                <module.icon className={`w-6 h-6 text-${module.color}`} />
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-text-primary group-hover:text-primary-500 transition-colors duration-300">
                  {module.name}
                </h3>
                <p className="text-sm text-text-secondary mt-1 mb-3">
                  {module.description}
                </p>
                <div className="space-y-1">
                  {module.features.map((feature) => (
                    <div key={feature} className="flex items-center space-x-2">
                      <div className="w-1 h-1 bg-primary-500 rounded-full"></div>
                      <span className="text-xs text-text-muted font-mono">{feature}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className="mt-4 pt-4 border-t border-border-primary">
              <Button
                variant="outline-primary"
                size="sm"
                fullWidth
              >
                Launch Module
              </Button>
            </div>
          </div>
        ))}
      </div>

      {/* Recent Activity */}
      <div className="card-elevated p-6">
        <h2 className="text-xl font-semibold text-text-primary mb-4 flex items-center space-x-2">
          <AcademicCapIcon className="w-6 h-6 text-primary-500" />
          <span>Recent Activity</span>
        </h2>
        <div className="space-y-3">
          <div className="flex items-center justify-between py-2 border-b border-border-primary">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-primary-50 rounded-full flex items-center justify-center">
                <ChatBubbleLeftRightIcon className="w-4 h-4 text-primary-500" />
              </div>
              <div>
                <p className="text-sm text-text-primary">Completed AI Tutor session on "Compound Interest"</p>
                <p className="text-xs text-text-muted">2 hours ago</p>
              </div>
            </div>
          </div>
          <div className="flex items-center justify-between py-2 border-b border-border-primary">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-gold-50 rounded-full flex items-center justify-center">
                <CalculatorIcon className="w-4 h-4 text-gold-500" />
              </div>
              <div>
                <p className="text-sm text-text-primary">Saved retirement scenario "Conservative Plan"</p>
                <p className="text-xs text-text-muted">1 day ago</p>
              </div>
            </div>
          </div>
          <div className="flex items-center justify-between py-2">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-success-50 rounded-full flex items-center justify-center">
                <TrophyIcon className="w-4 h-4 text-success-500" />
              </div>
              <div>
                <p className="text-sm text-text-primary">Achieved "Quick Learner" badge in Quiz Arena</p>
                <p className="text-xs text-text-muted">3 days ago</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Getting Started */}
      <div className="card-elevated p-6 bg-gradient-to-r from-primary-50 to-primary-100">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-text-primary mb-2">
              New to BeaconWealth?
            </h2>
            <p className="text-text-secondary mb-4">
              Take our interactive tour to learn about all the features and get started on your financial journey.
            </p>
            <Button variant="primary">
              Start Tour
            </Button>
          </div>
          <div className="hidden lg:block">
            <div className="w-24 h-24 bg-primary-500 bg-opacity-10 rounded-full flex items-center justify-center">
              <AcademicCapIcon className="w-12 h-12 text-primary-500" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}