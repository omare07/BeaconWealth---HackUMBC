import { Request, Response, NextFunction } from 'express';
import { supabase, dbHelpers } from '../services/database';
import { authService } from '../../modules/auth/services/authService';
import { ApiResponse } from '../types/api';
import { logger } from '../utils/logger';

export class DemoController {
  async seedDemoData(req: Request, res: Response, next: NextFunction) {
    try {
      // Create demo user
      const demoUser = await demoController.createDemoUser();
      
      // Create admin user
      const adminUser = await demoController.createAdminUser();
      
      // Create demo conversations
      await demoController.createDemoConversations(demoUser.id);
      
      // Create demo watchlist
      await demoController.createDemoWatchlist(demoUser.id);
      
      // Create demo retirement scenarios
      await demoController.createDemoRetirementScenarios(demoUser.id);
      
      // Create demo quiz questions
      await demoController.createDemoQuizQuestions();
      
      logger.info('Demo data seeded successfully');

      const response: ApiResponse<{ message: string; demoUser: any; adminUser: any }> = {
        success: true,
        data: {
          message: 'Demo data seeded successfully',
          demoUser: {
            id: demoUser.id,
            email: demoUser.email,
            firstName: demoUser.firstName,
            lastName: demoUser.lastName
          },
          adminUser: {
            id: adminUser.id,
            email: adminUser.email,
            firstName: adminUser.firstName,
            lastName: adminUser.lastName
          }
        },
        meta: {
          timestamp: new Date().toISOString(),
          requestId: req.id || 'unknown'
        }
      };

      res.status(200).json(response);
    } catch (error) {
      logger.error('Demo data seeding failed', { error });
      next(error);
    }
  }

  async resetDemoData(req: Request, res: Response, next: NextFunction) {
    try {
      // Delete all demo data (be careful in production!)
      await supabase.from('tutor_messages').delete().neq('id', '00000000-0000-0000-0000-000000000000');
      await supabase.from('tutor_conversations').delete().neq('id', '00000000-0000-0000-0000-000000000000');
      await supabase.from('watchlist_items').delete().neq('id', '00000000-0000-0000-0000-000000000000');
      await supabase.from('watchlists').delete().neq('id', '00000000-0000-0000-0000-000000000000');
      await supabase.from('retirement_scenarios').delete().neq('id', '00000000-0000-0000-0000-000000000000');
      await supabase.from('quiz_questions').delete().neq('id', '00000000-0000-0000-0000-000000000000');
      await supabase.from('user_sessions').delete().neq('id', '00000000-0000-0000-0000-000000000000');
      await supabase.from('users').delete().like('email', '%demo%');

      logger.info('Demo data reset successfully');

      const response: ApiResponse<{ message: string }> = {
        success: true,
        data: { message: 'Demo data reset successfully' },
        meta: {
          timestamp: new Date().toISOString(),
          requestId: req.id || 'unknown'
        }
      };

      res.status(200).json(response);
    } catch (error) {
      logger.error('Demo data reset failed', { error });
      next(error);
    }
  }

  async getDemoData(req: Request, res: Response, next: NextFunction) {
    try {
      const demoData = {
        user: {
          id: 'demo-user-123',
          email: 'demo@beaconwealth.com',
          firstName: 'Demo',
          lastName: 'User',
          createdAt: new Date().toISOString()
        },
        adminUser: {
          id: 'admin-user-123',
          email: 'admin@beaconwealth.com',
          username: 'Admin',
          firstName: 'Admin',
          lastName: 'User',
          createdAt: new Date().toISOString()
        },
        credentials: {
          demo: {
            email: 'demo@beaconwealth.com',
            password: 'DemoPassword123!'
          },
          admin: {
            username: 'Admin',
            password: 'admin123'
          }
        },
        simulator: {
          scenarios: [
            {
              name: 'Conservative Retirement',
              income: 75000,
              savingsRate: 0.15,
              age: 30,
              retirementAge: 65,
              allocations: { stocks: 0.4, bonds: 0.5, cash: 0.1 }
            },
            {
              name: 'Aggressive Growth',
              income: 60000,
              savingsRate: 0.20,
              age: 25,
              retirementAge: 60,
              allocations: { stocks: 0.8, bonds: 0.15, cash: 0.05 }
            }
          ]
        },
        quizArena: {
          sampleQuestions: [
            {
              id: 'demo-q1',
              questionText: 'What is compound interest?',
              options: [
                'Interest earned only on the principal amount',
                'Interest earned on both principal and previously earned interest',
                'A type of bank account',
                'A government bond'
              ],
              correctAnswer: 'Interest earned on both principal and previously earned interest',
              category: 'Investing Basics',
              difficulty: 'EASY'
            },
            {
              id: 'demo-q2',
              questionText: 'What does diversification mean in investing?',
              options: [
                'Putting all money in one stock',
                'Spreading investments across different assets to reduce risk',
                'Only investing in bonds',
                'Avoiding all investments'
              ],
              correctAnswer: 'Spreading investments across different assets to reduce risk',
              category: 'Risk Management',
              difficulty: 'EASY'
            }
          ],
          roomCodes: ['DEMO01', 'DEMO02', 'DEMO03']
        },
        explorer: {
          watchlist: [
            { symbol: 'AAPL', name: 'Apple Inc.', price: 150.25, change: 2.15 },
            { symbol: 'GOOGL', name: 'Alphabet Inc.', price: 2800.50, change: -15.30 },
            { symbol: 'MSFT', name: 'Microsoft Corp.', price: 380.75, change: 5.20 },
            { symbol: 'TSLA', name: 'Tesla Inc.', price: 250.00, change: -8.45 }
          ]
        },
        tutor: {
          conversations: [
            {
              id: 'demo-conv-1',
              title: 'Getting Started with Investing',
              messageCount: 4,
              lastMessage: 'Index funds are investment funds that track a specific market index...'
            }
          ],
          suggestions: [
            'How should I start investing with a small budget?',
            'What\'s the difference between a 401(k) and an IRA?',
            'How do I create an emergency fund?'
          ]
        }
      };

      logger.info('Demo data retrieved');

      const response: ApiResponse<typeof demoData> = {
        success: true,
        data: demoData,
        meta: {
          timestamp: new Date().toISOString(),
          requestId: req.id || 'unknown'
        }
      };

      res.status(200).json(response);
    } catch (error) {
      logger.error('Get demo data failed', { error });
      next(error);
    }
  }

  private async createDemoUser() {
    // Check if demo user already exists
    let demoUser = await dbHelpers.getUserByEmail('demo@beaconwealth.com');

    if (!demoUser) {
      const userData = {
        email: 'demo@beaconwealth.com',
        password: 'DemoPassword123!',
        firstName: 'Demo',
        lastName: 'User'
      };

      const authResponse = await authService.register(userData);
      demoUser = await dbHelpers.getUserById(authResponse.user.id);
    }

    return demoUser!;
  }

  private async createAdminUser() {
    // Check if admin user already exists
    let adminUser = await dbHelpers.getUserByEmail('admin@beaconwealth.com');

    if (!adminUser) {
      const userData = {
        email: 'admin@beaconwealth.com',
        password: 'admin123',
        firstName: 'Admin',
        lastName: 'User'
      };

      const authResponse = await authService.register(userData);
      adminUser = await dbHelpers.getUserById(authResponse.user.id);

      // Update admin user with premium subscription and verified status
      if (adminUser) {
        await dbHelpers.updateUser(adminUser.id, {
          email_verified: true,
          subscription_tier: 'PREMIUM'
        });
      }
    }

    return adminUser!;
  }

  private async createDemoConversations(userId: string) {
    // Create a demo conversation
    const { data: conversation, error } = await supabase
      .from('tutor_conversations')
      .insert({
        user_id: userId,
        title: 'Getting Started with Investing',
        topic: 'Investing Basics',
        message_count: 4,
        total_tokens: 150,
        status: 'ACTIVE'
      })
      .select()
      .single();

    if (error) throw error;

    // Add demo messages
    const { error: messagesError } = await supabase
      .from('tutor_messages')
      .insert([
        {
          conversation_id: conversation.id,
          role: 'USER',
          content: 'How should I start investing with a small budget?',
          tokens: 10
        },
        {
          conversation_id: conversation.id,
          role: 'ASSISTANT',
          content: 'Great question! Starting with a small budget is absolutely possible. Here are some key strategies: 1) Consider low-cost index funds or ETFs, 2) Look into fractional shares, 3) Start with a robo-advisor, 4) Focus on consistent contributions rather than large amounts. The most important thing is to start early and be consistent.',
          tokens: 60
        },
        {
          conversation_id: conversation.id,
          role: 'USER',
          content: 'What are index funds exactly?',
          tokens: 8
        },
        {
          conversation_id: conversation.id,
          role: 'ASSISTANT',
          content: 'Index funds are investment funds that track a specific market index, like the S&P 500. They offer instant diversification, low fees, and historically solid returns. Think of them as buying a tiny piece of hundreds of companies at once, rather than picking individual stocks.',
          tokens: 50
        }
      ]);

    if (messagesError) throw messagesError;
  }

  private async createDemoWatchlist(userId: string) {
    // Create default watchlist
    const { data: watchlist, error } = await supabase
      .from('watchlists')
      .insert({
        user_id: userId,
        name: 'My Watchlist',
        description: 'Demo watchlist with popular stocks',
        is_default: true,
        is_public: false
      })
      .select()
      .single();

    if (error) throw error;

    // Add demo stocks
    const { error: itemsError } = await supabase
      .from('watchlist_items')
      .insert([
        {
          watchlist_id: watchlist.id,
          symbol: 'AAPL',
          added_price: 150.25,
          notes: 'Tech giant with strong fundamentals',
          alerts: {},
          position: 1
        },
        {
          watchlist_id: watchlist.id,
          symbol: 'GOOGL',
          added_price: 2800.50,
          notes: 'Dominant in search and cloud',
          alerts: {},
          position: 2
        },
        {
          watchlist_id: watchlist.id,
          symbol: 'MSFT',
          added_price: 380.75,
          notes: 'Strong cloud and enterprise business',
          alerts: {},
          position: 3
        },
        {
          watchlist_id: watchlist.id,
          symbol: 'TSLA',
          added_price: 250.00,
          notes: 'Electric vehicle leader',
          alerts: {},
          position: 4
        }
      ]);

    if (itemsError) throw itemsError;
  }

  private async createDemoRetirementScenarios(userId: string) {
    const { error } = await supabase
      .from('retirement_scenarios')
      .insert([
        {
          user_id: userId,
          name: 'Conservative Plan',
          description: 'Low-risk retirement strategy',
          is_default: true,
          current_age: 30,
          retirement_age: 65,
          life_expectancy: 85,
          current_salary: 75000,
          current_savings: 25000,
          monthly_contribution: 500,
          employer_match_percent: 3,
          employer_match_limit: 2250,
          annual_return_rate: 6,
          inflation_rate: 2.5,
          salary_growth_rate: 2,
          social_security_benefit: 2000,
          other_income: 0,
          healthcare_costs: 500
        },
        {
          user_id: userId,
          name: 'Aggressive Plan',
          description: 'Higher-risk, higher-reward strategy',
          is_default: false,
          current_age: 25,
          retirement_age: 60,
          life_expectancy: 85,
          current_salary: 60000,
          current_savings: 10000,
          monthly_contribution: 800,
          employer_match_percent: 4,
          employer_match_limit: 2400,
          annual_return_rate: 8,
          inflation_rate: 2.5,
          salary_growth_rate: 3,
          social_security_benefit: 1800,
          other_income: 0,
          healthcare_costs: 600
        }
      ]);

    if (error) throw error;
  }

  private async createDemoQuizQuestions() {
    const { error } = await supabase
      .from('quiz_questions')
      .insert([
        {
          question_text: 'What is compound interest?',
          question_type: 'MULTIPLE_CHOICE',
          options: [
            'Interest earned only on the principal amount',
            'Interest earned on both principal and previously earned interest',
            'A type of bank account',
            'A government bond'
          ],
          correct_answer: 'Interest earned on both principal and previously earned interest',
          explanation: 'Compound interest is interest calculated on the initial principal and also on the accumulated interest from previous periods.',
          category: 'Investing Basics',
          difficulty_level: 'EASY',
          tags: ['compound interest', 'basics', 'investing'],
          is_verified: true,
          is_active: true,
          times_used: 0,
          times_correct: 0,
          average_response_time: 0
        },
        {
          question_text: 'What does diversification mean in investing?',
          question_type: 'MULTIPLE_CHOICE',
          options: [
            'Putting all money in one stock',
            'Spreading investments across different assets to reduce risk',
            'Only investing in bonds',
            'Avoiding all investments'
          ],
          correct_answer: 'Spreading investments across different assets to reduce risk',
          explanation: 'Diversification is a risk management strategy that mixes a wide variety of investments within a portfolio.',
          category: 'Risk Management',
          difficulty_level: 'EASY',
          tags: ['diversification', 'risk', 'portfolio'],
          is_verified: true,
          is_active: true,
          times_used: 0,
          times_correct: 0,
          average_response_time: 0
        },
        {
          question_text: 'What is a 401(k)?',
          question_type: 'MULTIPLE_CHOICE',
          options: [
            'A type of credit card',
            'An employer-sponsored retirement savings plan',
            'A government bond',
            'A type of insurance'
          ],
          correct_answer: 'An employer-sponsored retirement savings plan',
          explanation: 'A 401(k) is a retirement savings plan sponsored by an employer that allows employees to save and invest for their retirement on a tax-deferred basis.',
          category: 'Retirement Planning',
          difficulty_level: 'MEDIUM',
          tags: ['401k', 'retirement', 'employer'],
          is_verified: true,
          is_active: true,
          times_used: 0,
          times_correct: 0,
          average_response_time: 0
        }
      ]);

    if (error) throw error;
  }
}

export const demoController = new DemoController();