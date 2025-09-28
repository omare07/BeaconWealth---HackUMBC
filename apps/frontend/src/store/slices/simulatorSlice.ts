import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface SimulationInputs {
  // Personal information
  currentAge: number;
  retirementAge: number;
  lifeExpectancy: number;
  
  // Financial inputs
  currentSavings: number;
  monthlyContribution: number;
  employerMatch: number; // percentage
  employerMatchLimit: number; // percentage of salary
  currentSalary: number;
  
  // Assumptions
  expectedReturn: number; // percentage
  inflationRate: number; // percentage
  salaryGrowthRate: number; // percentage
  
  // Advanced options
  socialSecurityBenefit?: number;
  pensionBenefit?: number;
  otherIncome?: number;
  healthcareCosts?: number;
  taxRate?: number; // percentage
}

export interface SimulationResults {
  totalSavingsAtRetirement: number;
  monthlyIncomeInRetirement: number;
  replacementRatio: number; // percentage
  shortfall: number; // negative if surplus
  yearByYearProjection: {
    age: number;
    year: number;
    balance: number;
    contribution: number;
    employerContribution: number;
    growth: number;
    inflationAdjustedBalance: number;
  }[];
  milestones: {
    age: number;
    description: string;
    amount: number;
    achieved: boolean;
  }[];
  recommendations: {
    type: 'increase_contribution' | 'delay_retirement' | 'reduce_expenses' | 'optimize_investments';
    title: string;
    description: string;
    impact: number;
    priority: 'high' | 'medium' | 'low';
  }[];
}

export interface Scenario {
  id: string;
  name: string;
  description?: string;
  inputs: SimulationInputs;
  results?: SimulationResults;
  createdAt: Date;
  updatedAt: Date;
  isDefault?: boolean;
}

interface SimulatorState {
  // Current simulation
  currentInputs: SimulationInputs;
  currentResults: SimulationResults | null;
  isCalculating: boolean;
  calculationError: string | null;
  
  // Scenarios
  scenarios: Scenario[];
  activeScenarioId: string | null;
  isLoadingScenarios: boolean;
  scenarioError: string | null;
  
  // Comparison
  comparisonScenarios: string[]; // scenario IDs
  comparisonResults: {
    [scenarioId: string]: SimulationResults;
  };
  
  // UI state
  selectedTab: 'inputs' | 'results' | 'scenarios' | 'comparison';
  chartView: 'balance' | 'contributions' | 'growth' | 'income';
  timelineView: 'yearly' | 'milestone';
  
  // Preferences
  preferences: {
    currency: 'USD' | 'EUR' | 'GBP' | 'CAD';
    numberFormat: 'US' | 'EU';
    showInflationAdjusted: boolean;
    defaultRetirementAge: number;
    defaultLifeExpectancy: number;
    defaultExpectedReturn: number;
    defaultInflationRate: number;
  };
  
  // Demo data
  demoMode: boolean;
  demoScenarios: Scenario[];
}

const defaultInputs: SimulationInputs = {
  currentAge: 25,
  retirementAge: 65,
  lifeExpectancy: 85,
  currentSavings: 10000,
  monthlyContribution: 500,
  employerMatch: 50, // 50% match
  employerMatchLimit: 6, // up to 6% of salary
  currentSalary: 60000,
  expectedReturn: 7, // 7% annual return
  inflationRate: 2.5, // 2.5% inflation
  salaryGrowthRate: 3, // 3% salary growth
};

const initialState: SimulatorState = {
  currentInputs: defaultInputs,
  currentResults: null,
  isCalculating: false,
  calculationError: null,
  
  scenarios: [],
  activeScenarioId: null,
  isLoadingScenarios: false,
  scenarioError: null,
  
  comparisonScenarios: [],
  comparisonResults: {},
  
  selectedTab: 'inputs',
  chartView: 'balance',
  timelineView: 'yearly',
  
  preferences: {
    currency: 'USD',
    numberFormat: 'US',
    showInflationAdjusted: true,
    defaultRetirementAge: 65,
    defaultLifeExpectancy: 85,
    defaultExpectedReturn: 7,
    defaultInflationRate: 2.5,
  },
  
  demoMode: false,
  demoScenarios: [],
};

const simulatorSlice = createSlice({
  name: 'simulator',
  initialState,
  reducers: {
    // Input management
    updateInputs: (state, action: PayloadAction<Partial<SimulationInputs>>) => {
      state.currentInputs = { ...state.currentInputs, ...action.payload };
    },
    
    resetInputs: (state) => {
      state.currentInputs = defaultInputs;
    },
    
    setInputsFromScenario: (state, action: PayloadAction<SimulationInputs>) => {
      state.currentInputs = action.payload;
    },
    
    // Calculation management
    setCalculating: (state, action: PayloadAction<boolean>) => {
      state.isCalculating = action.payload;
      if (action.payload) {
        state.calculationError = null;
      }
    },
    
    setCalculationResults: (state, action: PayloadAction<SimulationResults>) => {
      state.currentResults = action.payload;
      state.isCalculating = false;
      state.calculationError = null;
    },
    
    setCalculationError: (state, action: PayloadAction<string>) => {
      state.calculationError = action.payload;
      state.isCalculating = false;
    },
    
    clearResults: (state) => {
      state.currentResults = null;
      state.calculationError = null;
    },
    
    // Scenario management
    setScenarios: (state, action: PayloadAction<Scenario[]>) => {
      state.scenarios = action.payload;
      state.isLoadingScenarios = false;
      state.scenarioError = null;
    },
    
    addScenario: (state, action: PayloadAction<Scenario>) => {
      state.scenarios.push(action.payload);
    },
    
    updateScenario: (state, action: PayloadAction<{ id: string; updates: Partial<Scenario> }>) => {
      const scenario = state.scenarios.find(s => s.id === action.payload.id);
      if (scenario) {
        Object.assign(scenario, action.payload.updates);
        scenario.updatedAt = new Date();
      }
    },
    
    deleteScenario: (state, action: PayloadAction<string>) => {
      state.scenarios = state.scenarios.filter(s => s.id !== action.payload);
      if (state.activeScenarioId === action.payload) {
        state.activeScenarioId = null;
      }
      // Remove from comparison if present
      state.comparisonScenarios = state.comparisonScenarios.filter(id => id !== action.payload);
      delete state.comparisonResults[action.payload];
    },
    
    setActiveScenario: (state, action: PayloadAction<string | null>) => {
      state.activeScenarioId = action.payload;
      if (action.payload) {
        const scenario = state.scenarios.find(s => s.id === action.payload);
        if (scenario) {
          state.currentInputs = scenario.inputs;
          state.currentResults = scenario.results || null;
        }
      }
    },
    
    setLoadingScenarios: (state, action: PayloadAction<boolean>) => {
      state.isLoadingScenarios = action.payload;
    },
    
    setScenarioError: (state, action: PayloadAction<string | null>) => {
      state.scenarioError = action.payload;
      state.isLoadingScenarios = false;
    },
    
    // Comparison management
    addToComparison: (state, action: PayloadAction<string>) => {
      if (!state.comparisonScenarios.includes(action.payload) && state.comparisonScenarios.length < 4) {
        state.comparisonScenarios.push(action.payload);
      }
    },
    
    removeFromComparison: (state, action: PayloadAction<string>) => {
      state.comparisonScenarios = state.comparisonScenarios.filter(id => id !== action.payload);
      delete state.comparisonResults[action.payload];
    },
    
    clearComparison: (state) => {
      state.comparisonScenarios = [];
      state.comparisonResults = {};
    },
    
    setComparisonResults: (state, action: PayloadAction<{ [scenarioId: string]: SimulationResults }>) => {
      state.comparisonResults = action.payload;
    },
    
    updateComparisonResult: (state, action: PayloadAction<{ scenarioId: string; results: SimulationResults }>) => {
      state.comparisonResults[action.payload.scenarioId] = action.payload.results;
    },
    
    // UI state management
    setSelectedTab: (state, action: PayloadAction<SimulatorState['selectedTab']>) => {
      state.selectedTab = action.payload;
    },
    
    setChartView: (state, action: PayloadAction<SimulatorState['chartView']>) => {
      state.chartView = action.payload;
    },
    
    setTimelineView: (state, action: PayloadAction<SimulatorState['timelineView']>) => {
      state.timelineView = action.payload;
    },
    
    // Preferences management
    updatePreferences: (state, action: PayloadAction<Partial<SimulatorState['preferences']>>) => {
      state.preferences = { ...state.preferences, ...action.payload };
    },
    
    // Demo mode
    setDemoMode: (state, action: PayloadAction<boolean>) => {
      state.demoMode = action.payload;
    },
    
    setDemoScenarios: (state, action: PayloadAction<Scenario[]>) => {
      state.demoScenarios = action.payload;
    },
    
    // Bulk operations
    importScenarios: (state, action: PayloadAction<Scenario[]>) => {
      // Merge imported scenarios, avoiding duplicates
      const existingIds = new Set(state.scenarios.map(s => s.id));
      const newScenarios = action.payload.filter(s => !existingIds.has(s.id));
      state.scenarios.push(...newScenarios);
    },
    
    // Reset state
    resetSimulatorState: () => initialState,
    
    // Quick scenario creation
    createQuickScenario: (state, action: PayloadAction<{ name: string; modifications: Partial<SimulationInputs> }>) => {
      const newScenario: Scenario = {
        id: Date.now().toString(),
        name: action.payload.name,
        inputs: { ...state.currentInputs, ...action.payload.modifications },
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      state.scenarios.push(newScenario);
    },
  },
});

export const {
  updateInputs,
  resetInputs,
  setInputsFromScenario,
  setCalculating,
  setCalculationResults,
  setCalculationError,
  clearResults,
  setScenarios,
  addScenario,
  updateScenario,
  deleteScenario,
  setActiveScenario,
  setLoadingScenarios,
  setScenarioError,
  addToComparison,
  removeFromComparison,
  clearComparison,
  setComparisonResults,
  updateComparisonResult,
  setSelectedTab,
  setChartView,
  setTimelineView,
  updatePreferences,
  setDemoMode,
  setDemoScenarios,
  importScenarios,
  resetSimulatorState,
  createQuickScenario,
} = simulatorSlice.actions;

export default simulatorSlice.reducer;