import { logger } from '../../../shared/utils/logger';

export interface RetirementRequest {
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

export interface RetirementProjection {
  age: number;
  year: number;
  balance: number;
  contributions: number;
  returns: number;
  withdrawals: number;
}

export interface MonteCarloResult {
  scenario: string;
  finalBalance: number;
  projections: RetirementProjection[];
  successProbability: number;
  medianBalance: number;
}

export interface RetirementResponse {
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

export class SimulatorService {
  private readonly DEFAULT_ASSUMPTIONS = {
    inflationRate: 0.025,
    stockReturn: 0.07,
    bondReturn: 0.04,
    cashReturn: 0.01,
    withdrawalRate: 0.04,
    retirementAge: 65,
    lifeExpectancy: 85,
    employerMatch: 0.03
  };

  async calculateRetirement(request: RetirementRequest): Promise<RetirementResponse> {
    try {
      logger.info('Starting retirement calculation', { request });

      const assumptions = this.DEFAULT_ASSUMPTIONS;
      const retirementAge = request.retirementAge || assumptions.retirementAge;
      const yearsToRetirement = retirementAge - request.age;
      const currentSavings = request.currentSavings || 0;
      const employerMatch = request.employerMatch || assumptions.employerMatch;

      // Calculate annual contribution
      const annualContribution = request.income * request.savingsRate;
      const employerContribution = Math.min(
        request.income * employerMatch,
        annualContribution
      );
      const totalAnnualContribution = annualContribution + employerContribution;

      // Run Monte Carlo simulations
      const scenarios = ['Conservative', 'Moderate', 'Optimistic'];
      const projections: MonteCarloResult[] = [];

      for (const scenario of scenarios) {
        const result = await this.runMonteCarloSimulation(
          scenario,
          currentSavings,
          totalAnnualContribution,
          request.allocations,
          request.age,
          retirementAge,
          assumptions
        );
        projections.push(result);
      }

      // Calculate summary metrics
      const moderateProjection = projections.find(p => p.scenario === 'Moderate')!;
      const projectedRetirementIncome = moderateProjection.finalBalance * assumptions.withdrawalRate;
      const targetIncome = request.income * 0.8; // 80% replacement ratio
      const shortfallRisk = Math.max(0, (targetIncome - projectedRetirementIncome) / targetIncome);
      
      // Calculate recommended savings rate
      const recommendedSavingsRate = this.calculateRecommendedSavingsRate(
        request.income,
        targetIncome,
        request.age,
        retirementAge,
        currentSavings,
        employerMatch,
        request.allocations,
        assumptions
      );

      const response: RetirementResponse = {
        projections,
        summary: {
          recommendedSavingsRate,
          projectedRetirementIncome,
          shortfallRisk,
          yearsToRetirement
        },
        assumptions: {
          inflationRate: assumptions.inflationRate,
          stockReturn: assumptions.stockReturn,
          bondReturn: assumptions.bondReturn,
          cashReturn: assumptions.cashReturn,
          withdrawalRate: assumptions.withdrawalRate
        }
      };

      logger.info('Retirement calculation completed', { 
        userId: 'anonymous',
        yearsToRetirement,
        projectedIncome: projectedRetirementIncome
      });

      return response;
    } catch (error) {
      logger.error('Retirement calculation failed', { error, request });
      throw error;
    }
  }

  private async runMonteCarloSimulation(
    scenario: string,
    initialBalance: number,
    annualContribution: number,
    allocations: { stocks: number; bonds: number; cash: number },
    currentAge: number,
    retirementAge: number,
    assumptions: any
  ): Promise<MonteCarloResult> {
    const numSimulations = 1000;
    const results: number[] = [];
    const projections: RetirementProjection[] = [];
    
    // Get scenario-specific return adjustments
    const returnMultipliers = this.getScenarioMultipliers(scenario);
    
    for (let sim = 0; sim < numSimulations; sim++) {
      let balance = initialBalance;
      const yearlyProjections: RetirementProjection[] = [];
      
      for (let age = currentAge; age < retirementAge; age++) {
        const year = new Date().getFullYear() + (age - currentAge);
        
        // Calculate returns with volatility
        const stockReturn = this.generateRandomReturn(
          assumptions.stockReturn * returnMultipliers.stocks,
          0.15 // 15% volatility
        );
        const bondReturn = this.generateRandomReturn(
          assumptions.bondReturn * returnMultipliers.bonds,
          0.05 // 5% volatility
        );
        const cashReturn = assumptions.cashReturn * returnMultipliers.cash;
        
        // Calculate weighted return
        const portfolioReturn = 
          allocations.stocks * stockReturn +
          allocations.bonds * bondReturn +
          allocations.cash * cashReturn;
        
        const returns = balance * portfolioReturn;
        balance += returns + annualContribution;
        
        if (sim === 0) { // Store projections from first simulation for display
          yearlyProjections.push({
            age,
            year,
            balance,
            contributions: annualContribution,
            returns,
            withdrawals: 0
          });
        }
      }
      
      results.push(balance);
      if (sim === 0) {
        projections.push(...yearlyProjections);
      }
    }
    
    // Calculate statistics
    results.sort((a, b) => a - b);
    const medianBalance = results[Math.floor(results.length / 2)];
    const finalBalance = results[Math.floor(results.length * 0.5)]; // Use median as representative
    
    // Calculate success probability (ability to maintain lifestyle)
    const targetBalance = annualContribution * 25; // 25x annual contribution rule
    const successCount = results.filter(r => r >= targetBalance).length;
    const successProbability = successCount / numSimulations;
    
    return {
      scenario,
      finalBalance,
      projections,
      successProbability,
      medianBalance
    };
  }

  private getScenarioMultipliers(scenario: string): { stocks: number; bonds: number; cash: number } {
    switch (scenario) {
      case 'Conservative':
        return { stocks: 0.8, bonds: 0.9, cash: 1.0 };
      case 'Moderate':
        return { stocks: 1.0, bonds: 1.0, cash: 1.0 };
      case 'Optimistic':
        return { stocks: 1.2, bonds: 1.1, cash: 1.0 };
      default:
        return { stocks: 1.0, bonds: 1.0, cash: 1.0 };
    }
  }

  private generateRandomReturn(expectedReturn: number, volatility: number): number {
    // Box-Muller transformation for normal distribution
    const u1 = Math.random();
    const u2 = Math.random();
    const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
    
    return expectedReturn + (volatility * z);
  }

  private calculateRecommendedSavingsRate(
    income: number,
    targetIncome: number,
    currentAge: number,
    retirementAge: number,
    currentSavings: number,
    employerMatch: number,
    allocations: { stocks: number; bonds: number; cash: number },
    assumptions: any
  ): number {
    const yearsToRetirement = retirementAge - currentAge;
    const targetBalance = targetIncome / assumptions.withdrawalRate;
    
    // Calculate expected portfolio return
    const expectedReturn = 
      allocations.stocks * assumptions.stockReturn +
      allocations.bonds * assumptions.bondReturn +
      allocations.cash * assumptions.cashReturn;
    
    // Future value of current savings
    const futureValueCurrentSavings = currentSavings * Math.pow(1 + expectedReturn, yearsToRetirement);
    
    // Remaining balance needed
    const remainingNeeded = Math.max(0, targetBalance - futureValueCurrentSavings);
    
    // Calculate required annual contribution using future value of annuity formula
    const annuityFactor = (Math.pow(1 + expectedReturn, yearsToRetirement) - 1) / expectedReturn;
    const requiredAnnualContribution = remainingNeeded / annuityFactor;
    
    // Account for employer match
    const requiredPersonalContribution = requiredAnnualContribution / (1 + employerMatch);
    
    // Convert to savings rate
    const recommendedRate = Math.min(0.5, Math.max(0.05, requiredPersonalContribution / income));
    
    return Math.round(recommendedRate * 100) / 100; // Round to 2 decimal places
  }
}

export const simulatorService = new SimulatorService();