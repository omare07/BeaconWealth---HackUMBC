import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

// API Types
interface RetirementRequest {
  income: number;
  savingsRate: number;
  age: number;
  allocations: {
    stocks: number;
    bonds: number;
    cash: number;
  };
  retirementAge?: number;
  currentSavings?: number;
  employerMatch?: number;
}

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

interface ApiResponse<T> {
  success: boolean;
  data: T;
  meta: {
    timestamp: string;
    requestId: string;
  };
}

interface ScenarioData {
  name: string;
  description: string;
  expectedReturn: number;
  volatility: number;
  allocation: {
    stocks: number;
    bonds: number;
    cash: number;
  };
}

interface AssumptionsData {
  economic: {
    inflationRate: number;
    realGrowthRate: number;
    unemploymentRate: number;
  };
  investment: {
    stockReturn: number;
    bondReturn: number;
    cashReturn: number;
    stockVolatility: number;
    bondVolatility: number;
  };
  retirement: {
    withdrawalRate: number;
    socialSecurityReplacement: number;
    healthcareCostInflation: number;
    lifeExpectancy: number;
  };
  tax: {
    ordinaryIncomeRate: number;
    capitalGainsRate: number;
    retirementAccountTaxRate: number;
  };
}

interface AllocationValidation {
  isValid: boolean;
  total: number;
  allocations: {
    stocks: number;
    bonds: number;
    cash: number;
  };
  recommendations: string[];
}

export const simulatorApi = createApi({
  reducerPath: 'simulatorApi',
  baseQuery: fetchBaseQuery({
    baseUrl: `${API_BASE_URL}/simulator`,
  }),
  tagTypes: ['Scenario', 'Simulation'],
  endpoints: (builder) => ({
    calculateRetirement: builder.mutation<ApiResponse<RetirementResponse>, RetirementRequest>({
      query: (data) => ({
        url: '/retirement',
        method: 'POST',
        body: data,
      }),
      transformResponse: (response: ApiResponse<RetirementResponse>) => response,
    }),
    getScenarios: builder.query<ApiResponse<ScenarioData[]>, void>({
      query: () => '/scenarios',
    }),
    getAssumptions: builder.query<ApiResponse<AssumptionsData>, void>({
      query: () => '/assumptions',
    }),
    validateAllocation: builder.mutation<ApiResponse<AllocationValidation>, { allocations: { stocks: number; bonds: number; cash: number } }>({
      query: (data) => ({
        url: '/validate-allocation',
        method: 'POST',
        body: data,
      }),
    }),
    generateRetirementAnalysis: builder.mutation<ApiResponse<{ analysis: string; retirementData: any }>, { retirementData: any; userParams: any }>({
      query: (data) => ({
        url: '/analyze',
        method: 'POST',
        body: data,
      }),
    }),
  }),
});

export const {
  useCalculateRetirementMutation,
  useGetScenariosQuery,
  useGetAssumptionsQuery,
  useValidateAllocationMutation,
  useGenerateRetirementAnalysisMutation,
} = simulatorApi;