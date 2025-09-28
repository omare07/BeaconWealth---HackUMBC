import { logger } from '../../../shared/utils/logger';

export interface QuickStatsData {
  label: string;
  value: string;
  change: string;
  positive: boolean;
}

export interface PortfolioPerformanceData {
  month: string;
  Portfolio: number;
  'S&P 500': number;
}

export interface AssetAllocationData {
  name: string;
  value: number;
  amount: number;
  color: string;
}

export interface MonthlyContributionsData {
  month: string;
  'Actual Contributions': number;
  'Target': number;
}

export class DashboardService {
  
  /**
   * Get quick stats for the dashboard
   */
  async getQuickStats(userId: string): Promise<QuickStatsData[]> {
    try {
      // Generate dynamic mock data based on user ID
      const userSeed = this.getUserSeed(userId);
      const basePortfolioValue = 100000 + (userSeed % 50000);
      const portfolioChange = ((userSeed % 100) - 50) / 10; // -5% to +5%
      
      const baseSavings = 2000 + (userSeed % 1000);
      const savingsChange = ((userSeed % 200) - 100);
      
      const learningProgress = 50 + (userSeed % 40);
      const progressChange = ((userSeed % 20) - 10);
      
      const quizRanking = 20 + (userSeed % 80);
      const rankingChange = ((userSeed % 20) - 10);

      return [
        {
          label: 'Portfolio Value',
          value: `$${basePortfolioValue.toLocaleString()}`,
          change: `${portfolioChange >= 0 ? '+' : ''}${portfolioChange.toFixed(1)}%`,
          positive: portfolioChange >= 0
        },
        {
          label: 'Monthly Savings',
          value: `$${baseSavings.toLocaleString()}`,
          change: `${savingsChange >= 0 ? '+' : ''}$${Math.abs(savingsChange)}`,
          positive: savingsChange >= 0
        },
        {
          label: 'Learning Progress',
          value: `${learningProgress}%`,
          change: `${progressChange >= 0 ? '+' : ''}${progressChange}%`,
          positive: progressChange >= 0
        },
        {
          label: 'Quiz Ranking',
          value: `#${quizRanking}`,
          change: `${rankingChange >= 0 ? '+' : ''}${rankingChange}`,
          positive: rankingChange >= 0
        }
      ];
    } catch (error) {
      logger.error('Failed to get quick stats', { error, userId });
      throw error;
    }
  }

  /**
   * Get portfolio performance data for charts
   */
  async getPortfolioPerformance(userId: string): Promise<PortfolioPerformanceData[]> {
    try {
      const userSeed = this.getUserSeed(userId);
      const baseValue = 100000 + (userSeed % 30000);
      
      // Generate 12 months of data
      const months = [
        'Jan 2024', 'Feb 2024', 'Mar 2024', 'Apr 2024', 'May 2024', 'Jun 2024',
        'Jul 2024', 'Aug 2024', 'Sep 2024', 'Oct 2024', 'Nov 2024', 'Dec 2024'
      ];

      return months.map((month, index) => {
        const portfolioVariation = (Math.sin((userSeed + index) * 0.5) * 0.1 + 0.02) * (index + 1);
        const benchmarkVariation = (Math.sin((userSeed + index + 10) * 0.4) * 0.08 + 0.015) * (index + 1);
        
        return {
          month,
          Portfolio: Math.round(baseValue * (1 + portfolioVariation)),
          'S&P 500': Math.round(baseValue * (1 + benchmarkVariation))
        };
      });
    } catch (error) {
      logger.error('Failed to get portfolio performance', { error, userId });
      throw error;
    }
  }

  /**
   * Get asset allocation data
   */
  async getAssetAllocation(userId: string): Promise<AssetAllocationData[]> {
    try {
      const userSeed = this.getUserSeed(userId);
      const totalValue = 100000 + (userSeed % 50000);
      
      // Generate allocation percentages that add up to 100%
      const stocksPercent = 60 + (userSeed % 20); // 60-80%
      const bondsPercent = 15 + ((userSeed * 2) % 15); // 15-30%
      const realEstatePercent = 5 + ((userSeed * 3) % 10); // 5-15%
      const cashPercent = 100 - stocksPercent - bondsPercent - realEstatePercent;

      return [
        {
          name: 'Stocks',
          value: stocksPercent,
          amount: Math.round(totalValue * stocksPercent / 100),
          color: '#00D9FF'
        },
        {
          name: 'Bonds',
          value: bondsPercent,
          amount: Math.round(totalValue * bondsPercent / 100),
          color: '#FFD93D'
        },
        {
          name: 'Real Estate',
          value: realEstatePercent,
          amount: Math.round(totalValue * realEstatePercent / 100),
          color: '#FF6B6B'
        },
        {
          name: 'Cash',
          value: cashPercent,
          amount: Math.round(totalValue * cashPercent / 100),
          color: '#4ECDC4'
        }
      ];
    } catch (error) {
      logger.error('Failed to get asset allocation', { error, userId });
      throw error;
    }
  }

  /**
   * Get monthly contributions data
   */
  async getMonthlyContributions(userId: string): Promise<MonthlyContributionsData[]> {
    try {
      const userSeed = this.getUserSeed(userId);
      const baseTarget = 2000 + (userSeed % 1000);
      
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

      return months.map((month, index) => {
        // Generate some variation in actual contributions
        const variation = (Math.sin((userSeed + index) * 0.8) * 0.2); // ±20% variation
        const actualContribution = Math.round(baseTarget * (1 + variation));
        
        return {
          month,
          'Actual Contributions': Math.max(0, actualContribution),
          'Target': baseTarget
        };
      });
    } catch (error) {
      logger.error('Failed to get monthly contributions', { error, userId });
      throw error;
    }
  }

  /**
   * Generate a consistent seed number from user ID for reproducible mock data
   */
  private getUserSeed(userId: string): number {
    let hash = 0;
    for (let i = 0; i < userId.length; i++) {
      const char = userId.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return Math.abs(hash);
  }
}

export const dashboardService = new DashboardService();