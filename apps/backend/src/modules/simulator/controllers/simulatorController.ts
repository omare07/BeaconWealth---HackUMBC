import { Request, Response, NextFunction } from 'express';
import { simulatorService, RetirementRequest } from '../services/simulatorService';
import { ApiResponse } from '../../../shared/types/api';
import { logger } from '../../../shared/utils/logger';
import { llmService } from '../../../shared/services/llmService';

export class SimulatorController {
  async calculateRetirement(req: Request, res: Response, next: NextFunction) {
    try {
      const retirementRequest: RetirementRequest = req.body;
      
      logger.info('Processing retirement calculation request', {
        userId: req.user?.id || 'anonymous',
        income: retirementRequest.income,
        age: retirementRequest.age
      });

      const result = await simulatorService.calculateRetirement(retirementRequest);

      const response: ApiResponse<typeof result> = {
        success: true,
        data: result,
        meta: {
          timestamp: new Date().toISOString(),
          requestId: req.id || 'unknown'
        }
      };

      res.status(200).json(response);
    } catch (error) {
      logger.error('Retirement calculation failed', { 
        error, 
        userId: req.user?.id || 'anonymous',
        request: req.body 
      });
      next(error);
    }
  }

  async getScenarios(req: Request, res: Response, next: NextFunction) {
    try {
      const scenarios = [
        {
          name: 'Conservative',
          description: 'Lower risk, steady growth with focus on capital preservation',
          expectedReturn: 0.056, // 5.6%
          volatility: 0.08,
          allocation: {
            stocks: 0.3,
            bonds: 0.6,
            cash: 0.1
          }
        },
        {
          name: 'Moderate',
          description: 'Balanced approach with moderate risk and growth potential',
          expectedReturn: 0.07, // 7%
          volatility: 0.12,
          allocation: {
            stocks: 0.6,
            bonds: 0.3,
            cash: 0.1
          }
        },
        {
          name: 'Aggressive',
          description: 'Higher risk, higher potential returns for long-term growth',
          expectedReturn: 0.084, // 8.4%
          volatility: 0.16,
          allocation: {
            stocks: 0.8,
            bonds: 0.15,
            cash: 0.05
          }
        }
      ];

      const response: ApiResponse<typeof scenarios> = {
        success: true,
        data: scenarios,
        meta: {
          timestamp: new Date().toISOString(),
          requestId: req.id || 'unknown'
        }
      };

      res.status(200).json(response);
    } catch (error) {
      logger.error('Get scenarios failed', { error });
      next(error);
    }
  }

  async getAssumptions(req: Request, res: Response, next: NextFunction) {
    try {
      const assumptions = {
        economic: {
          inflationRate: 0.025,
          realGrowthRate: 0.02,
          unemploymentRate: 0.04
        },
        investment: {
          stockReturn: 0.07,
          bondReturn: 0.04,
          cashReturn: 0.01,
          stockVolatility: 0.15,
          bondVolatility: 0.05
        },
        retirement: {
          withdrawalRate: 0.04,
          socialSecurityReplacement: 0.4,
          healthcareCostInflation: 0.05,
          lifeExpectancy: 85
        },
        tax: {
          ordinaryIncomeRate: 0.22,
          capitalGainsRate: 0.15,
          retirementAccountTaxRate: 0.22
        }
      };

      const response: ApiResponse<typeof assumptions> = {
        success: true,
        data: assumptions,
        meta: {
          timestamp: new Date().toISOString(),
          requestId: req.id || 'unknown'
        }
      };

      res.status(200).json(response);
    } catch (error) {
      logger.error('Get assumptions failed', { error });
      next(error);
    }
  }

  async validateAllocation(req: Request, res: Response, next: NextFunction) {
    try {
      const { allocations } = req.body;
      
      if (!allocations || typeof allocations !== 'object') {
        return res.status(400).json({
          success: false,
          error: {
            code: 'INVALID_ALLOCATION',
            message: 'Allocations object is required',
            timestamp: new Date().toISOString(),
            requestId: req.id || 'unknown'
          }
        });
      }

      const { stocks = 0, bonds = 0, cash = 0 } = allocations;
      const total = stocks + bonds + cash;
      const isValid = Math.abs(total - 1) <= 0.01; // Allow 1% tolerance

      const validation = {
        isValid,
        total,
        allocations: {
          stocks,
          bonds,
          cash
        },
        recommendations: this.generateAllocationRecommendations(allocations)
      };

      const response: ApiResponse<typeof validation> = {
        success: true,
        data: validation,
        meta: {
          timestamp: new Date().toISOString(),
          requestId: req.id || 'unknown'
        }
      };

      res.status(200).json(response);
    } catch (error) {
      logger.error('Allocation validation failed', { error });
      next(error);
    }
  }

  private generateAllocationRecommendations(allocations: any): string[] {
    const recommendations: string[] = [];
    const { stocks = 0, bonds = 0, cash = 0 } = allocations;

    if (stocks > 0.9) {
      recommendations.push('Consider reducing stock allocation for better diversification');
    }
    
    if (stocks < 0.1) {
      recommendations.push('Consider increasing stock allocation for long-term growth');
    }

    if (cash > 0.2) {
      recommendations.push('High cash allocation may limit growth potential');
    }

    if (bonds > 0.7) {
      recommendations.push('High bond allocation may be too conservative for long-term goals');
    }

    if (recommendations.length === 0) {
      recommendations.push('Your allocation looks well-balanced');
    }

    return recommendations;
  }

  async generateRetirementAnalysis(req: Request, res: Response, next: NextFunction) {
    try {
      const { retirementData, userParams } = req.body;
      
      if (!retirementData || !userParams) {
        return res.status(400).json({
          success: false,
          error: {
            code: 'MISSING_DATA',
            message: 'Retirement data and user parameters are required',
            timestamp: new Date().toISOString(),
            requestId: req.id || 'unknown'
          }
        });
      }

      logger.info('Processing retirement analysis request', {
        userId: req.user?.id || 'anonymous',
        currentAge: userParams.currentAge,
        retirementAge: userParams.retirementAge
      });

      const analysisData = {
        ...retirementData,
        userParams
      };

      const analysisResult = await llmService.generateRetirementAnalysis(analysisData);

      const response: ApiResponse<{ analysis: string; retirementData: typeof retirementData }> = {
        success: true,
        data: {
          analysis: analysisResult.content,
          retirementData
        },
        meta: {
          timestamp: new Date().toISOString(),
          requestId: req.id || 'unknown'
        }
      };

      logger.info('Retirement analysis generated and sent', {
        userId: req.user?.id || 'anonymous',
        analysisLength: analysisResult.content.length,
        tokens: analysisResult.tokens
      });

      res.status(200).json(response);
    } catch (error) {
      logger.error('Retirement analysis generation failed', {
        error,
        userId: req.user?.id || 'anonymous',
        request: req.body
      });
      next(error);
    }
  }
}

export const simulatorController = new SimulatorController();