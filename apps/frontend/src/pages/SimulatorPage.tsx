import React, { useState, useEffect } from 'react';
import {
  CalculatorIcon,
  ChartBarIcon,
  InformationCircleIcon,
  ArrowPathIcon,
  DocumentArrowDownIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, Legend } from 'recharts';
import { Button } from '../components/common/Button';
import { Card, StatCard } from '../components/common/Card';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { Modal } from '../components/common/Modal';
import { MarkdownRenderer } from '../components/common/MarkdownRenderer';
import { useCalculateRetirementMutation, useGenerateRetirementAnalysisMutation } from '../store/api/simulatorApi';
import {
  TRowePriceColors,
  ChartTheme,
  formatCurrency
} from '../constants/chartTheme';

interface SimulationParams {
  currentAge: number;
  retirementAge: number;
  currentSavings: number;
  monthlyContribution: number;
  annualIncome: number;
  savingsRate: number;
  expectedReturn: number;
  inflationRate: number;
  stockAllocation: number;
  bondAllocation: number;
}

// Backend API interfaces
interface RetirementProjection {
  age: number;
  year: number;
  balance: number;
  contributions: number;
  returns: number;
  withdrawals: number;
}

interface MonteCarloResult {
  scenario: string;
  finalBalance: number;
  projections: RetirementProjection[];
  successProbability: number;
  medianBalance: number;
}

interface RetirementResponse {
  projections: MonteCarloResult[];
  summary: {
    recommendedSavingsRate: number;
    projectedRetirementIncome: number;
    shortfallRisk: number;
    yearsToRetirement: number;
  };
  assumptions: {
    inflationRate: number;
    stockReturn: number;
    bondReturn: number;
    cashReturn: number;
    withdrawalRate: number;
  };
}

// Chart data interface
interface GrowthData {
  year: number;
  age: number;
  totalSavings: number;
  contributions: number;
  growth: number;
}

const DEFAULT_PARAMS: SimulationParams = {
  currentAge: 30,
  retirementAge: 65,
  currentSavings: 50000,
  monthlyContribution: 1000,
  annualIncome: 75000,
  savingsRate: 15,
  expectedReturn: 7,
  inflationRate: 3,
  stockAllocation: 70,
  bondAllocation: 30,
};

export default function SimulatorPage() {
  const [params, setParams] = useState<SimulationParams>(DEFAULT_PARAMS);
  const [retirementData, setRetirementData] = useState<RetirementResponse | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);
  const [scenarios, setScenarios] = useState<Array<{ name: string; params: SimulationParams; result: RetirementResponse }>>([]);
  const [growthData, setGrowthData] = useState<GrowthData[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [analysisModalOpen, setAnalysisModalOpen] = useState(false);
  const [analysisData, setAnalysisData] = useState<{
    analysis: string;
    retirementData: any;
  } | null>(null);
  
  // RTK Query hooks for API calls
  const [calculateRetirement, { isLoading: isApiLoading }] = useCalculateRetirementMutation();
  const [generateAnalysis, { isLoading: isGeneratingAnalysis }] = useGenerateRetirementAnalysisMutation();

  const updateParam = (key: keyof SimulationParams, value: number) => {
    setParams(prev => ({ ...prev, [key]: value }));
  };

  const generateGrowthDataFromProjections = (projections: RetirementProjection[]): GrowthData[] => {
    return projections.map((projection, index) => ({
      year: index,
      age: projection.age,
      totalSavings: Math.round(projection.balance),
      contributions: Math.round(projection.contributions * (index + 1)), // Cumulative contributions
      growth: Math.round(Math.max(0, projection.balance - (projection.contributions * (index + 1))))
    }));
  };

  const calculateProjection = async () => {
    setIsCalculating(true);
    setError(null);
    
    try {
      // Convert frontend params to backend API format
      const apiRequest = {
        income: params.annualIncome,
        savingsRate: params.savingsRate / 100, // Convert percentage to decimal
        age: params.currentAge,
        allocations: {
          stocks: params.stockAllocation / 100, // Convert percentage to decimal
          bonds: params.bondAllocation / 100,
          cash: (100 - params.stockAllocation - params.bondAllocation) / 100 // Calculate cash allocation
        },
        retirementAge: params.retirementAge,
        currentSavings: params.currentSavings,
        employerMatch: 0.03 // Default 3% employer match
      };

      const response = await calculateRetirement(apiRequest).unwrap();
      
      // Extract data from API response wrapper
      const retirementResponse = response.data;
      
      // Use the moderate scenario for main display
      const moderateScenario = retirementResponse.projections.find((p: MonteCarloResult) => p.scenario === 'Moderate') || retirementResponse.projections[0];
      
      // Generate chart data from the moderate scenario projections
      const chartData = generateGrowthDataFromProjections(moderateScenario.projections);
      setGrowthData(chartData);
      
      setRetirementData(retirementResponse);
      setIsCalculating(false);
    } catch (error: any) {
      console.error('Retirement calculation failed:', error);
      setError(error?.data?.error?.message || 'Failed to calculate retirement projection. Please try again.');
      setIsCalculating(false);
    }
  };

  const saveScenario = () => {
    if (!retirementData) return;
    
    const scenarioName = `Scenario ${scenarios.length + 1}`;
    setScenarios(prev => [...prev, {
      name: scenarioName,
      params: { ...params },
      result: { ...retirementData }
    }]);
  };

  const loadScenario = (scenario: typeof scenarios[0]) => {
    setParams(scenario.params);
    setRetirementData(scenario.result);
    
    // Regenerate chart data for the loaded scenario
    const moderateScenario = scenario.result.projections.find((p: MonteCarloResult) => p.scenario === 'Moderate') || scenario.result.projections[0];
    const chartData = generateGrowthDataFromProjections(moderateScenario.projections);
    setGrowthData(chartData);
  };

  const handleGenerateAnalysis = async () => {
    if (!retirementData) return;

    try {
      const userParams = {
        currentAge: params.currentAge,
        retirementAge: params.retirementAge,
        currentSavings: params.currentSavings,
        annualIncome: params.annualIncome,
        savingsRate: params.savingsRate,
        stockAllocation: params.stockAllocation,
        bondAllocation: params.bondAllocation
      };

      const result = await generateAnalysis({
        retirementData,
        userParams
      }).unwrap();
      
      // Set analysis data and open modal
      setAnalysisData({
        analysis: result.data.analysis,
        retirementData: result.data.retirementData
      });
      setAnalysisModalOpen(true);
    } catch (error) {
      console.error('Failed to generate retirement analysis:', error);
      // You could add a toast notification here
    }
  };

  useEffect(() => {
    calculateProjection();
  }, [params]);

  const Slider = ({
    label,
    value,
    min,
    max,
    step = 1,
    onChange,
    format = (v: number) => v.toString(),
    suffix = ''
  }: {
    label: string;
    value: number;
    min: number;
    max: number;
    step?: number;
    onChange: (value: number) => void;
    format?: (value: number) => string;
    suffix?: string;
  }) => (
    <div className="space-y-2">
      <div className="flex justify-between items-center">
        <label className="body-sm font-mono text-text-secondary">{label}</label>
        <span className="body-sm font-mono text-gold-500">
          {format(value)}{suffix}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full h-2 bg-background-secondary rounded-lg appearance-none cursor-pointer slider"
      />
    </div>
  );

  return (
    <div className="h-screen flex">
      {/* Left Panel - Controls */}
      <div className="w-96 border-r border-retro-light p-6 space-y-6 overflow-y-auto">
        {/* Header */}
        <div className="flex items-center space-x-3">
          <CalculatorIcon className="w-8 h-8 text-neon-yellow" />
          <div>
            <h1 className="text-2xl font-retro font-bold text-neon-yellow">Retirement Simulator</h1>
            <p className="text-sm text-gray-400">Plan your financial future</p>
          </div>
        </div>

        {/* Basic Info */}
        <Card variant="default" padding="md">
          <h3 className="text-lg font-retro font-bold text-neon-yellow mb-4">
            Basic Information
          </h3>
          <div className="space-y-4">
            <Slider
              label="Current Age"
              value={params.currentAge}
              min={18}
              max={80}
              onChange={(value) => updateParam('currentAge', value)}
              suffix=" years"
            />
            <Slider
              label="Retirement Age"
              value={params.retirementAge}
              min={50}
              max={80}
              onChange={(value) => updateParam('retirementAge', value)}
              suffix=" years"
            />
            <Slider
              label="Annual Income"
              value={params.annualIncome}
              min={30000}
              max={500000}
              step={5000}
              onChange={(value) => updateParam('annualIncome', value)}
              format={(v) => `$${(v / 1000).toFixed(0)}K`}
            />
          </div>
        </Card>

        {/* Savings */}
        <Card variant="default" padding="md">
          <h3 className="text-lg font-retro font-bold text-neon-yellow mb-4">
            Savings Strategy
          </h3>
          <div className="space-y-4">
            <Slider
              label="Current Savings"
              value={params.currentSavings}
              min={0}
              max={1000000}
              step={5000}
              onChange={(value) => updateParam('currentSavings', value)}
              format={(v) => `$${(v / 1000).toFixed(0)}K`}
            />
            <Slider
              label="Monthly Contribution"
              value={params.monthlyContribution}
              min={100}
              max={10000}
              step={50}
              onChange={(value) => updateParam('monthlyContribution', value)}
              format={(v) => `$${v.toLocaleString()}`}
            />
            <Slider
              label="Savings Rate"
              value={params.savingsRate}
              min={5}
              max={50}
              onChange={(value) => updateParam('savingsRate', value)}
              suffix="%"
            />
          </div>
        </Card>

        {/* Investment Allocation */}
        <Card variant="default" padding="md">
          <h3 className="text-lg font-retro font-bold text-neon-yellow mb-4">
            Investment Mix
          </h3>
          <div className="space-y-4">
            <Slider
              label="Stock Allocation"
              value={params.stockAllocation}
              min={0}
              max={100}
              onChange={(value) => {
                updateParam('stockAllocation', value);
                updateParam('bondAllocation', 100 - value);
              }}
              suffix="%"
            />
            <Slider
              label="Bond Allocation"
              value={params.bondAllocation}
              min={0}
              max={100}
              onChange={(value) => {
                updateParam('bondAllocation', value);
                updateParam('stockAllocation', 100 - value);
              }}
              suffix="%"
            />
            <Slider
              label="Expected Return"
              value={params.expectedReturn}
              min={3}
              max={12}
              step={0.5}
              onChange={(value) => updateParam('expectedReturn', value)}
              suffix="% annually"
            />
          </div>
        </Card>

        {/* Actions */}
        <div className="space-y-3">
          <Button
            variant="primary"
            fullWidth
            onClick={calculateProjection}
            loading={isCalculating || isApiLoading}
            leftIcon={<ArrowPathIcon className="w-4 h-4" />}
          >
            Recalculate
          </Button>
          
          {retirementData && (
            <Button
              variant="outline-primary"
              fullWidth
              onClick={saveScenario}
              leftIcon={<DocumentArrowDownIcon className="w-4 h-4" />}
            >
              Save Scenario
            </Button>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 p-6 space-y-6">
        {/* Results Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-retro font-bold text-white">
              Retirement Projection
            </h2>
            <p className="text-gray-400">
              Based on {params.retirementAge - params.currentAge} years of saving
            </p>
          </div>
          
          {retirementData && (
            <Button
              variant="ghost"
              leftIcon={<InformationCircleIcon className="w-4 h-4" />}
            >
              Explain Changes
            </Button>
          )}
        </div>

        {/* Key Metrics */}
        {retirementData ? (
          <div className="grid grid-cols-4 gap-4">
            <StatCard
              title="Total at Retirement"
              value={`$${(retirementData.projections[0].finalBalance / 1000000).toFixed(1)}M`}
              change={`${Math.round(retirementData.projections[0].successProbability * 100)}% confidence`}
              changeType="positive"
              neon
            />
            <StatCard
              title="Monthly Income"
              value={`$${Math.round(retirementData.summary.projectedRetirementIncome / 12).toLocaleString()}`}
              change="4% withdrawal rule"
              changeType="neutral"
              neon
            />
            <StatCard
              title="Years to Retirement"
              value={`${retirementData.summary.yearsToRetirement} years`}
              change="Time remaining"
              changeType="positive"
              neon
            />
            <StatCard
              title="Success Rate"
              value={`${Math.round(retirementData.projections[0].successProbability * 100)}%`}
              change="Monte Carlo simulation"
              changeType={retirementData.projections[0].successProbability > 0.8 ? 'positive' : retirementData.projections[0].successProbability > 0.6 ? 'neutral' : 'negative'}
              neon
            />
          </div>
        ) : error ? (
          <div className="grid grid-cols-1 gap-4">
            <Card variant="default" padding="md">
              <div className="flex items-center space-x-3 text-red-400">
                <ExclamationTriangleIcon className="w-6 h-6" />
                <div>
                  <p className="font-semibold">Calculation Error</p>
                  <p className="text-sm text-gray-400">{error}</p>
                </div>
              </div>
            </Card>
          </div>
        ) : (
          <div className="grid grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <Card key={i} variant="default" padding="md">
                <LoadingSpinner size="sm" />
              </Card>
            ))}
          </div>
        )}

        {/* Chart and Analysis */}
        <div className="grid grid-cols-2 gap-6">
          {/* Projection Chart */}
          <Card variant="neon" padding="md">
            <h3 className="text-lg font-retro font-bold text-neon-yellow mb-4">
              Savings Growth Projection
            </h3>
            <div className="h-64 bg-retro-dark rounded border border-retro-light">
              {isCalculating || isApiLoading ? (
                <div className="h-full flex items-center justify-center">
                  <div className="text-center space-y-2">
                    <LoadingSpinner size="md" />
                    <p className="text-sm text-gray-400">Calculating projections...</p>
                  </div>
                </div>
              ) : growthData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={growthData} margin={{ top: 24, right: 32, left: 64, bottom: 64 }}>
                    <CartesianGrid
                      strokeDasharray={ChartTheme.grid.strokeDasharray}
                      stroke={ChartTheme.grid.stroke}
                      strokeWidth={ChartTheme.grid.strokeWidth}
                      opacity={ChartTheme.grid.opacity}
                    />
                    <XAxis
                      dataKey="age"
                      stroke={ChartTheme.axis.stroke}
                      fontSize={ChartTheme.axis.fontSize}
                      fontWeight={ChartTheme.axis.fontWeight}
                      tick={{ fill: ChartTheme.axis.tick.fill, fontSize: ChartTheme.axis.tick.fontSize }}
                      label={{
                        value: 'Age (Years)',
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
                        `$${(value / 1000).toFixed(0)}K`,
                        name === 'totalSavings' ? 'Total Portfolio Value' :
                        name === 'contributions' ? 'Total Contributions' : 'Investment Growth'
                      ]}
                      labelFormatter={(age) => `Age: ${age} years`}
                      labelStyle={{ color: TRowePriceColors.chart.textMuted }}
                    />
                    <Legend
                      wrapperStyle={ChartTheme.legend.wrapperStyle}
                      iconType="rect"
                    />
                    <Area
                      type="monotone"
                      dataKey="contributions"
                      stackId="1"
                      stroke={TRowePriceColors.primary.blue}
                      fill={TRowePriceColors.primary.blue}
                      fillOpacity={ChartTheme.area.fillOpacity}
                      strokeWidth={ChartTheme.area.strokeWidth}
                      name="Total Contributions"
                    />
                    <Area
                      type="monotone"
                      dataKey="growth"
                      stackId="1"
                      stroke={TRowePriceColors.gold.primary}
                      fill={TRowePriceColors.gold.primary}
                      fillOpacity={ChartTheme.area.fillOpacity + 0.1}
                      strokeWidth={ChartTheme.area.strokeWidth}
                      name="Investment Growth"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center">
                  <div className="text-center space-y-2">
                    <ChartBarIcon className="w-12 h-12 text-neon-yellow mx-auto" />
                    <p className="text-sm text-gray-400">Adjust parameters to see projection</p>
                  </div>
                </div>
              )}
            </div>
          </Card>

          {/* Allocation Breakdown */}
          <Card variant="default" padding="md">
            <h3 className="text-lg font-retro font-bold text-neon-yellow mb-4">
              Portfolio Allocation
            </h3>
            <div className="space-y-4">
              {/* Allocation Visual */}
              <div className="h-8 bg-retro-dark rounded overflow-hidden flex">
                <div
                  className="transition-all duration-300"
                  style={{
                    width: `${params.stockAllocation}%`,
                    backgroundColor: TRowePriceColors.primary.blue
                  }}
                />
                <div
                  className="transition-all duration-300"
                  style={{
                    width: `${params.bondAllocation}%`,
                    backgroundColor: TRowePriceColors.gold.primary
                  }}
                />
              </div>
              
              {/* Legend */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <div
                      className="w-3 h-3 rounded"
                      style={{ backgroundColor: TRowePriceColors.primary.blue }}
                    ></div>
                    <span className="text-sm text-gray-300">Stocks</span>
                  </div>
                  <span className="text-sm font-mono text-white">{params.stockAllocation}%</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <div
                      className="w-3 h-3 rounded"
                      style={{ backgroundColor: TRowePriceColors.gold.primary }}
                    ></div>
                    <span className="text-sm text-gray-300">Bonds</span>
                  </div>
                  <span className="text-sm font-mono text-white">{params.bondAllocation}%</span>
                </div>
              </div>
              
              {/* Risk Assessment */}
              <div className="pt-4 border-t border-retro-light">
                <p className="text-sm text-gray-400 mb-2">Risk Level:</p>
                <div className="flex items-center space-x-2">
                  <div className={`px-3 py-1 rounded text-xs font-mono ${
                    params.stockAllocation > 80 ? 'text-red-600' :
                    params.stockAllocation > 60 ? 'text-yellow-600' :
                    'text-green-600'
                  }`}
                  style={{
                    backgroundColor: params.stockAllocation > 80 ?
                      `${TRowePriceColors.chart.negative}20` :
                      params.stockAllocation > 60 ?
                      `${TRowePriceColors.gold.primary}20` :
                      `${TRowePriceColors.chart.positive}20`
                  }}>
                    {params.stockAllocation > 80 ? 'High Risk' :
                     params.stockAllocation > 60 ? 'Moderate Risk' : 'Conservative'}
                  </div>
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* Scenarios */}
        {scenarios.length > 0 && (
          <Card variant="default" padding="md">
            <h3 className="text-lg font-retro font-bold text-neon-yellow mb-4">
              Saved Scenarios
            </h3>
            <div className="grid grid-cols-3 gap-4">
              {scenarios.map((scenario, index) => (
                <button
                  key={index}
                  onClick={() => loadScenario(scenario)}
                  className="text-left p-4 bg-retro-gray border border-retro-light rounded hover:border-neon-yellow transition-colors duration-300"
                >
                  <p className="font-mono font-bold text-white mb-2">{scenario.name}</p>
                  <div className="space-y-1 text-xs text-gray-400">
                    <p>Age: {scenario.params.currentAge} → {scenario.params.retirementAge}</p>
                    <p>Monthly: ${scenario.params.monthlyContribution.toLocaleString()}</p>
                    <p>Result: ${(scenario.result.projections[0].finalBalance / 1000000).toFixed(1)}M</p>
                  </div>
                </button>
              ))}
            </div>
          </Card>
        )}

        {/* Insights */}
        <Card variant="neon" padding="md">
          <h3 className="text-lg font-retro font-bold text-neon-yellow mb-4">
            AI Insights & Recommendations
          </h3>
          <div className="space-y-3 text-sm text-gray-300">
            {retirementData && (
              <>
                <p>
                  Based on your current plan, you're {retirementData.projections[0].successProbability > 0.8 ? 'on track' : 'behind'} for a comfortable retirement.
                  {retirementData.projections[0].successProbability < 0.7 && ' Consider increasing your savings rate or adjusting your allocation.'}
                </p>
                
                <p>
                  Your {params.stockAllocation}% stock allocation is {
                    params.stockAllocation > 80 ? 'aggressive but could provide higher returns' :
                    params.stockAllocation > 60 ? 'well-balanced for long-term growth' :
                    'conservative, which may limit growth potential'
                  }.
                </p>
                
                <p>
                  At your current savings rate of {params.savingsRate}%, you're contributing
                  ${(params.monthlyContribution * 12).toLocaleString()} annually.
                  {params.savingsRate < 15 && ' Financial experts recommend saving at least 15% for retirement.'}
                </p>
                
                {retirementData.summary.shortfallRisk > 0.1 && (
                  <p className="text-yellow-400">
                    Warning: There's a {Math.round(retirementData.summary.shortfallRisk * 100)}% shortfall risk.
                    Consider increasing your savings rate to {Math.round(retirementData.summary.recommendedSavingsRate * 100)}%.
                  </p>
                )}
              </>
            )}
            
            <div className="pt-3 border-t border-retro-light">
              <Button
                variant="outline-primary"
                size="sm"
                onClick={handleGenerateAnalysis}
                disabled={isGeneratingAnalysis || !retirementData}
                loading={isGeneratingAnalysis}
              >
                {isGeneratingAnalysis ? 'Generating...' : 'Get Detailed Analysis'}
              </Button>
            </div>
          </div>
        </Card>
      </div>

      {/* Analysis Modal */}
      <Modal
        isOpen={analysisModalOpen}
        onClose={() => setAnalysisModalOpen(false)}
        title="AI Retirement Analysis"
        size="xl"
      >
        {analysisData && (
          <div className="space-y-6">
            {/* Retirement Summary */}
            <div className="bg-retro-gray border border-retro-light rounded-lg p-4">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-xl font-retro font-bold text-white">Retirement Plan Summary</h3>
                  <p className="text-gray-400">
                    {params.yearsToRetirement} years to retirement (Age {params.currentAge} → {params.retirementAge})
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-mono font-bold text-neon-yellow">
                    ${retirementData ? (retirementData.projections[0].finalBalance / 1000000).toFixed(1) : '0'}M
                  </p>
                  <p className="text-sm text-gray-400">Projected Balance</p>
                </div>
              </div>
            </div>

            {/* Analysis Content */}
            <div className="bg-retro-dark border border-retro-light rounded-lg p-6 max-h-96 overflow-y-auto">
              <MarkdownRenderer content={analysisData.analysis} />
            </div>

            {/* Modal Actions */}
            <div className="flex justify-end space-x-3">
              <Button
                variant="outline-primary"
                onClick={() => setAnalysisModalOpen(false)}
              >
                Close
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}