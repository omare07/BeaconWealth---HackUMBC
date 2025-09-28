import axios from 'axios';
import { logger } from '../utils/logger';
import { AppError, ErrorCode } from '../middleware/errorHandler';

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface ChatResponse {
  content: string;
  tokens: number;
  model: string;
}

export interface ChatOptions {
  model?: string;
  maxTokens?: number;
  temperature?: number;
  systemPrompt?: string;
}

export class LLMService {
  private openRouterApiKey: string | null = null;
  private isConfigured = false;
  private baseURL = 'https://openrouter.ai/api/v1';
  private defaultModel = 'x-ai/grok-4-fast:free';

  constructor() {
    this.initialize();
  }

  private initialize() {
    this.openRouterApiKey = process.env.OPENROUTER_API_KEY || null;
    
    // Enhanced diagnostic logging
    logger.info('LLM Service initialization', {
      hasApiKey: !!this.openRouterApiKey,
      apiKeyLength: this.openRouterApiKey ? this.openRouterApiKey.length : 0,
      apiKeyPrefix: this.openRouterApiKey ? this.openRouterApiKey.substring(0, 10) + '...' : 'none',
      baseURL: this.baseURL,
      defaultModel: this.defaultModel
    });
    
    if (this.openRouterApiKey) {
      this.isConfigured = true;
      logger.info('OpenRouter service initialized with Grok model');
    } else {
      logger.warn('OpenRouter API key not found, using mock responses');
    }
  }

  async chat(messages: ChatMessage[], options: ChatOptions = {}): Promise<ChatResponse> {
    try {
      // Enhanced diagnostic logging
      logger.info('LLM chat request initiated', {
        isConfigured: this.isConfigured,
        hasApiKey: !!this.openRouterApiKey,
        messageCount: messages.length,
        options
      });

      if (!this.isConfigured || !this.openRouterApiKey) {
        logger.warn('Using mock response - service not configured or API key missing');
        return this.getMockResponse(messages);
      }

      const {
        model = this.defaultModel,
        maxTokens = 1000,
        temperature = 0.7,
        systemPrompt
      } = options;

      // Add system prompt if provided
      const chatMessages = systemPrompt 
        ? [{ role: 'system' as const, content: systemPrompt }, ...messages]
        : messages;

      // Log the request details (without sensitive data)
      logger.info('Making OpenRouter API request', {
        url: `${this.baseURL}/chat/completions`,
        model,
        messageCount: chatMessages.length,
        maxTokens,
        temperature
      });

      const response = await axios.post(
        `${this.baseURL}/chat/completions`,
        {
          model,
          messages: chatMessages,
          max_tokens: maxTokens,
          temperature,
        },
        {
          headers: {
            'Authorization': `Bearer ${this.openRouterApiKey}`,
            'Content-Type': 'application/json',
            'HTTP-Referer': 'https://beaconwealth.com',
            'X-Title': 'BeaconWealth AI Assistant'
          },
          timeout: 30000
        }
      );

      // Log successful response details
      logger.info('OpenRouter API response received', {
        status: response.status,
        hasChoices: !!response.data.choices,
        choicesCount: response.data.choices?.length || 0,
        hasUsage: !!response.data.usage,
        totalTokens: response.data.usage?.total_tokens || 0
      });

      const completion = response.data;
      const responseContent = completion.choices[0]?.message?.content;
      
      if (!responseContent) {
        throw new AppError(ErrorCode.EXTERNAL_API_ERROR, 'No response from OpenRouter', 500);
      }

      return {
        content: responseContent,
        tokens: completion.usage?.total_tokens || 0,
        model
      };
    } catch (error) {
      // Enhanced error logging
      const errorDetails = {
        message: error instanceof Error ? error.message : String(error),
        status: (error as any)?.response?.status,
        statusText: (error as any)?.response?.statusText,
        responseData: (error as any)?.response?.data,
        isAxiosError: (error as any)?.isAxiosError,
        code: (error as any)?.code,
        messageCount: messages.length
      };
      
      logger.error('LLM chat failed - detailed error info', errorDetails);
      
      if (error instanceof AppError) {
        throw error;
      }

      // Fallback to mock response on API error
      logger.warn('Falling back to mock response due to API error', {
        errorType: error instanceof Error ? error.constructor.name : typeof error
      });
      return this.getMockResponse(messages);
    }
  }

  async generateFinancialAdvice(query: string, context?: any): Promise<ChatResponse> {
    const systemPrompt = `You are BeaconWealth AI, a knowledgeable financial advisor assistant powered by Grok. 
    You provide helpful, accurate, and educational financial guidance while being clear that you're an AI assistant 
    and users should consult with qualified financial professionals for personalized advice.
    
    Key guidelines:
    - Be helpful and educational
    - Use clear, accessible language
    - Provide specific examples when helpful
    - Always include appropriate disclaimers
    - Focus on general financial principles and education
    - Encourage users to seek professional advice for complex situations
    - Be conversational and engaging like Grok, but maintain professionalism`;

    const messages: ChatMessage[] = [
      { role: 'user', content: query }
    ];

    if (context) {
      messages.unshift({
        role: 'system',
        content: `Additional context: ${JSON.stringify(context)}`
      });
    }

    return this.chat(messages, {
      systemPrompt,
      model: this.defaultModel,
      maxTokens: 800,
      temperature: 0.7
    });
  }

  async generateStockAnalysis(stockData: {
    symbol: string;
    name: string;
    price: number;
    change: number;
    changePercent: number;
    volume: number;
    marketCap?: number;
    peRatio?: number;
    eps?: number;
    week52High?: number;
    week52Low?: number;
  }): Promise<ChatResponse> {
    const systemPrompt = `You are BeaconWealth AI, a sophisticated financial analyst powered by Grok.
    You provide comprehensive, professional stock analysis reports that are educational and insightful.
    
    Your analysis should be structured, detailed, and include:
    1. Executive Summary
    2. Current Performance Analysis
    3. Technical Analysis
    4. Fundamental Analysis
    5. Risk Assessment
    6. Market Context
    7. Key Considerations
    
    Guidelines:
    - Be thorough and professional
    - Use clear, accessible language while maintaining analytical depth
    - Provide specific insights based on the data provided
    - Include both bullish and bearish perspectives
    - Always include appropriate disclaimers
    - Focus on educational value
    - Use markdown formatting for better readability`;

    const analysisPrompt = `Please provide a comprehensive stock analysis for ${stockData.symbol} (${stockData.name}) based on the following current data:

Current Price: $${stockData.price.toFixed(2)}
Daily Change: ${stockData.change >= 0 ? '+' : ''}$${stockData.change.toFixed(2)} (${stockData.changePercent >= 0 ? '+' : ''}${stockData.changePercent.toFixed(2)}%)
Volume: ${stockData.volume?.toLocaleString() || 'N/A'}
Market Cap: ${stockData.marketCap ? `$${(stockData.marketCap / 1e9).toFixed(1)}B` : 'N/A'}
P/E Ratio: ${stockData.peRatio && stockData.peRatio > 0 ? stockData.peRatio.toFixed(2) : 'N/A'}
EPS: ${stockData.eps ? `$${stockData.eps.toFixed(2)}` : 'N/A'}
52-Week High: ${stockData.week52High ? `$${stockData.week52High.toFixed(2)}` : 'N/A'}
52-Week Low: ${stockData.week52Low ? `$${stockData.week52Low.toFixed(2)}` : 'N/A'}

Please provide a detailed analysis covering all the key areas mentioned in your instructions. Make it comprehensive but accessible to both novice and experienced investors.`;

    const messages: ChatMessage[] = [
      { role: 'user', content: analysisPrompt }
    ];

    return this.chat(messages, {
      systemPrompt,
      model: this.defaultModel,
      maxTokens: 2000,
      temperature: 0.7
    });
  }

  async generateRetirementAnalysis(retirementData: {
    projections: any[];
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
    userParams: {
      currentAge: number;
      retirementAge: number;
      currentSavings: number;
      annualIncome: number;
      savingsRate: number;
      stockAllocation: number;
      bondAllocation: number;
    };
  }): Promise<ChatResponse> {
    const systemPrompt = `You are BeaconWealth AI, a sophisticated retirement planning analyst powered by Grok.
    You provide comprehensive, professional retirement analysis reports that are educational and actionable.
    
    Your analysis should be structured, detailed, and include:
    1. Executive Summary
    2. Current Retirement Readiness Assessment
    3. Projected Retirement Income Analysis
    4. Risk Assessment & Scenarios
    5. Portfolio Allocation Review
    6. Actionable Recommendations
    7. Key Considerations & Next Steps
    
    Guidelines:
    - Be thorough and professional while remaining accessible
    - Use clear, actionable language
    - Provide specific insights based on the data provided
    - Include both optimistic and conservative perspectives
    - Always include appropriate disclaimers
    - Focus on educational value and actionable advice
    - Use markdown formatting for better readability
    - Be encouraging but realistic about retirement planning`;

    const { projections, summary, assumptions, userParams } = retirementData;
    const moderateScenario = projections.find(p => p.scenario === 'Moderate') || projections[0];

    const analysisPrompt = `Please provide a comprehensive retirement analysis based on the following data:

**Current Situation:**
- Age: ${userParams.currentAge} years old
- Retirement Age: ${userParams.retirementAge} years old
- Years to Retirement: ${summary.yearsToRetirement} years
- Current Savings: $${userParams.currentSavings.toLocaleString()}
- Annual Income: $${userParams.annualIncome.toLocaleString()}
- Current Savings Rate: ${userParams.savingsRate}%

**Portfolio Allocation:**
- Stocks: ${userParams.stockAllocation}%
- Bonds: ${userParams.bondAllocation}%
- Cash: ${100 - userParams.stockAllocation - userParams.bondAllocation}%

**Retirement Projections:**
- Projected Retirement Balance: $${moderateScenario.finalBalance.toLocaleString()}
- Projected Annual Retirement Income: $${summary.projectedRetirementIncome.toLocaleString()}
- Success Probability: ${Math.round(moderateScenario.successProbability * 100)}%
- Shortfall Risk: ${Math.round(summary.shortfallRisk * 100)}%
- Recommended Savings Rate: ${Math.round(summary.recommendedSavingsRate * 100)}%

**Economic Assumptions:**
- Expected Stock Return: ${(assumptions.stockReturn * 100).toFixed(1)}%
- Expected Bond Return: ${(assumptions.bondReturn * 100).toFixed(1)}%
- Inflation Rate: ${(assumptions.inflationRate * 100).toFixed(1)}%
- Withdrawal Rate: ${(assumptions.withdrawalRate * 100).toFixed(1)}%

Please provide a detailed analysis covering all the key areas mentioned in your instructions. Make it comprehensive but accessible, with specific actionable recommendations for improving retirement readiness.`;

    const messages: ChatMessage[] = [
      { role: 'user', content: analysisPrompt }
    ];

    return this.chat(messages, {
      systemPrompt,
      model: this.defaultModel,
      maxTokens: 2500,
      temperature: 0.7
    });
  }

  async generateQuizQuestion(category: string, difficulty: 'easy' | 'medium' | 'hard'): Promise<any> {
    const systemPrompt = `Generate a financial literacy quiz question for the category "${category}" 
    at ${difficulty} difficulty level. Return a JSON object with:
    - question: the question text
    - options: array of 4 multiple choice options
    - correctAnswer: the correct option
    - explanation: brief explanation of the answer
    
    Make the question engaging and educational. Ensure the correct answer is clearly identifiable and the explanation is helpful for learning.`;

    const messages: ChatMessage[] = [
      { 
        role: 'user', 
        content: `Generate a ${difficulty} ${category} quiz question` 
      }
    ];

    try {
      const response = await this.chat(messages, {
        systemPrompt,
        model: this.defaultModel,
        maxTokens: 400,
        temperature: 0.8
      });

      return JSON.parse(response.content);
    } catch (error) {
      logger.error('Quiz question generation failed', { error, category, difficulty });
      return this.getMockQuizQuestion(category, difficulty);
    }
  }

  private getMockResponse(messages: ChatMessage[]): ChatResponse {
    const lastMessage = messages[messages.length - 1];
    const query = lastMessage?.content.toLowerCase() || '';

    let mockContent = '';

    if (query.includes('retirement') || query.includes('401k') || query.includes('pension')) {
      mockContent = `Great question about retirement planning! Here are some key points to consider:

1. **Start Early**: The power of compound interest means starting early can significantly impact your retirement savings.

2. **Employer Match**: If your employer offers a 401(k) match, try to contribute at least enough to get the full match - it's free money!

3. **Diversification**: Consider a mix of stocks, bonds, and other investments based on your risk tolerance and time horizon.

4. **Regular Reviews**: Review and adjust your retirement strategy annually or when major life changes occur.

Remember, this is general educational information. For personalized retirement planning advice, consider consulting with a qualified financial advisor who can assess your specific situation.`;
    } else if (query.includes('invest') || query.includes('stock') || query.includes('portfolio')) {
      mockContent = `Here's some general guidance about investing:

1. **Risk vs. Return**: Generally, higher potential returns come with higher risk. Consider your risk tolerance and investment timeline.

2. **Diversification**: Don't put all your eggs in one basket. Spread investments across different asset classes and sectors.

3. **Dollar-Cost Averaging**: Consider investing a fixed amount regularly, which can help reduce the impact of market volatility.

4. **Emergency Fund First**: Before investing, ensure you have an emergency fund covering 3-6 months of expenses.

5. **Education**: Continue learning about investing through reputable sources and consider working with a financial advisor.

This is educational information only. Investment decisions should be made based on your individual circumstances and goals.`;
    } else {
      mockContent = `Thank you for your financial question! I'm BeaconWealth AI, powered by advanced language models to help with your financial education.

Here are some general financial principles that might be helpful:

• **Budget Basics**: Track income and expenses to understand your financial picture
• **Emergency Fund**: Aim for 3-6 months of expenses in a readily accessible account
• **Debt Management**: Focus on paying off high-interest debt first
• **Saving Goals**: Set specific, measurable financial goals with timelines
• **Professional Guidance**: Consider consulting with a qualified financial advisor for personalized advice

For more detailed assistance, I'm here to help with specific financial questions and educational content. Feel free to ask about investing, retirement planning, budgeting, or any other financial topics!`;
    }

    return {
      content: mockContent,
      tokens: mockContent.split(' ').length,
      model: 'mock-grok-model'
    };
  }

  private getMockQuizQuestion(category: string, difficulty: string): any {
    const questions = {
      'Investing': {
        easy: {
          question: "What is diversification in investing?",
          options: [
            "Putting all money in one stock",
            "Spreading investments across different assets",
            "Only investing in bonds",
            "Avoiding all investments"
          ],
          correctAnswer: "Spreading investments across different assets",
          explanation: "Diversification means spreading your investments across different types of assets to reduce risk."
        }
      },
      'Retirement': {
        medium: {
          question: "What is the main advantage of a 401(k) plan?",
          options: [
            "Guaranteed returns",
            "No contribution limits",
            "Tax advantages and potential employer matching",
            "Can withdraw anytime without penalty"
          ],
          correctAnswer: "Tax advantages and potential employer matching",
          explanation: "401(k) plans offer tax-deferred growth and many employers provide matching contributions."
        }
      }
    };

    const categoryQuestions = questions[category as keyof typeof questions];
    if (categoryQuestions) {
      return (categoryQuestions as any)[difficulty] || {
        question: `Sample ${difficulty} question about ${category}`,
        options: ["Option A", "Option B", "Option C", "Option D"],
        correctAnswer: "Option A",
        explanation: "This is a mock question for demonstration purposes."
      };
    }
    
    return {
      question: `Sample ${difficulty} question about ${category}`,
      options: ["Option A", "Option B", "Option C", "Option D"],
      correctAnswer: "Option A",
      explanation: "This is a mock question for demonstration purposes."
    };
  }

  isAvailable(): boolean {
    return this.isConfigured;
  }
}

export const llmService = new LLMService();