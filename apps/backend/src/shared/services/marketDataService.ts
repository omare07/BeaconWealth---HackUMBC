import axios from 'axios';
import { logger } from '../utils/logger';
import { AppError, ErrorCode } from '../middleware/errorHandler';

// Use dynamic import to handle yahoo-finance2 compatibility
let yahooFinance: any = null;

export interface StockQuote {
  symbol: string;
  price: number;
  change: number;
  changePercent: number;
  volume: number;
  marketCap?: number;
  peRatio?: number;
  eps?: number;
  week52High?: number;
  week52Low?: number;
  lastUpdated: Date;
}

export interface StockSearchResult {
  symbol: string;
  name: string;
  exchange: string;
  type: string;
}

export interface ChartDataPoint {
  timestamp: Date;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface MarketOverview {
  indices: {
    name: string;
    value: number;
    change: number;
    changePercent: number;
  }[];
  sectors: {
    name: string;
    change: number;
    changePercent: number;
  }[];
  topGainers: StockQuote[];
  topLosers: StockQuote[];
  mostActive: StockQuote[];
}

export interface CompanyProfile {
  symbol: string;
  name: string;
  marketCapitalization: number;
  shareOutstanding: number;
  country: string;
  currency: string;
  exchange: string;
  ipo: string;
  weburl: string;
  logo: string;
  finnhubIndustry: string;
}

export interface EarningsData {
  symbol: string;
  eps: number;
  epsEstimate: number;
  quarter: number;
  year: number;
  date: string;
}

interface CacheEntry<T> {
  data: T;
  timestamp: number;
  ttl: number;
}

export class MarketDataService {
  private cache = new Map<string, CacheEntry<any>>();
  private readonly CACHE_TTL = 5 * 60 * 1000; // 5 minutes TTL (more aggressive since no rate limits)
  private usePackage = false;
  
  // Major indices symbols
  private readonly MAJOR_INDICES = [
    { symbol: '^GSPC', name: 'S&P 500' },
    { symbol: '^DJI', name: 'Dow Jones' },
    { symbol: '^IXIC', name: 'NASDAQ' }
  ];

  // Watchlist companies for market overview
  private readonly WATCHLIST_COMPANIES = [
    'AAPL', 'GOOGL', 'MSFT', 'AMZN', 'TSLA', 'META', 'NVDA', 'JPM', 'JNJ', 'V'
  ];

  constructor() {
    this.initialize();
  }

  private async initialize() {
    try {
      // Try to load yahoo-finance2 package
      const yf = await import('yahoo-finance2');
      yahooFinance = yf.default || yf;
      this.usePackage = true;
      logger.info('Yahoo Finance service initialized with yahoo-finance2 package');
    } catch (error) {
      try {
        // Fallback to require
        yahooFinance = require('yahoo-finance2');
        this.usePackage = true;
        logger.info('Yahoo Finance service initialized with yahoo-finance2 package (require fallback)');
      } catch (requireError) {
        // Use HTTP fallback
        this.usePackage = false;
        logger.warn('Yahoo Finance package unavailable, using HTTP fallback', { error, requireError });
        logger.info('Yahoo Finance service initialized with HTTP fallback');
      }
    }
  }


  private getFromCache<T>(key: string): T | null {
    const entry = this.cache.get(key);
    if (!entry) return null;
    
    const now = Date.now();
    if (now - entry.timestamp > entry.ttl) {
      this.cache.delete(key);
      return null;
    }
    
    return entry.data;
  }

  private setCache<T>(key: string, data: T, ttl: number = this.CACHE_TTL): void {
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      ttl
    });
  }

  private async withCache<T>(
    cacheKey: string,
    fetcher: () => Promise<T>,
    ttl: number = this.CACHE_TTL
  ): Promise<T> {
    const cached = this.getFromCache<T>(cacheKey);
    if (cached) {
      logger.debug(`Cache hit for ${cacheKey}`);
      return cached;
    }

    try {
      const data = await fetcher();
      this.setCache(cacheKey, data, ttl);
      logger.debug(`Cache miss for ${cacheKey} - data fetched and cached`);
      return data;
    } catch (error) {
      logger.error(`Failed to fetch data for ${cacheKey}`, { error });
      throw error;
    }
  }

  private async makeYahooRequest(url: string): Promise<any> {
    try {
      const response = await axios.get(url, {
        timeout: 30000,
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
        }
      });
      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const status = error.response?.status;
        const message = error.response?.data?.error || error.message;
        
        logger.error('Yahoo Finance HTTP request failed', { 
          url, 
          status, 
          message,
          error: error.message 
        });
        throw new AppError(ErrorCode.EXTERNAL_API_ERROR, `API request failed: ${message}`, status || 500);
      }
      
      logger.error('Unexpected error in Yahoo Finance HTTP request', { url, error });
      throw new AppError(ErrorCode.INTERNAL_SERVER_ERROR, 'Unexpected error occurred', 500);
    }
  }

  async getStockQuote(symbol: string): Promise<StockQuote> {
    const cacheKey = `quote:${symbol.toUpperCase()}`;
    
    return this.withCache(cacheKey, async () => {
      if (this.usePackage && yahooFinance) {
        try {
          // Use quoteSummary to get comprehensive financial data
          const [quote, quoteSummary] = await Promise.allSettled([
            yahooFinance.quote(symbol.toUpperCase()),
            yahooFinance.quoteSummary(symbol.toUpperCase(), {
              modules: ['summaryDetail', 'defaultKeyStatistics', 'financialData']
            })
          ]);

          let quoteData = null;
          let summaryData = null;

          if (quote.status === 'fulfilled' && quote.value) {
            quoteData = quote.value;
          }

          if (quoteSummary.status === 'fulfilled' && quoteSummary.value) {
            summaryData = quoteSummary.value;
          }

          // If we have basic quote data, proceed
          if (quoteData && quoteData.regularMarketPrice) {
            const price = quoteData.regularMarketPrice || 0;
            const change = quoteData.regularMarketChange || 0;
            const changePercent = quoteData.regularMarketChangePercent || 0;
            const volume = quoteData.regularMarketVolume || 0;

            // Extract enhanced financial metrics from quoteSummary
            let marketCap = quoteData.marketCap;
            let peRatio = quoteData.trailingPE;
            let eps = quoteData.trailingEps;

            // Try to get more accurate data from quoteSummary modules
            if (summaryData) {
              // Market Cap from summaryDetail or defaultKeyStatistics
              if (summaryData.summaryDetail?.marketCap) {
                marketCap = summaryData.summaryDetail.marketCap;
              } else if (summaryData.defaultKeyStatistics?.marketCap) {
                marketCap = summaryData.defaultKeyStatistics.marketCap;
              }

              // P/E Ratio from summaryDetail or defaultKeyStatistics
              if (summaryData.summaryDetail?.trailingPE) {
                peRatio = summaryData.summaryDetail.trailingPE;
              } else if (summaryData.defaultKeyStatistics?.trailingPE) {
                peRatio = summaryData.defaultKeyStatistics.trailingPE;
              }

              // EPS from defaultKeyStatistics
              if (summaryData.defaultKeyStatistics?.trailingEps) {
                eps = summaryData.defaultKeyStatistics.trailingEps;
              }
            }

            return {
              symbol: symbol.toUpperCase(),
              price: Math.round(price * 100) / 100,
              change: Math.round(change * 100) / 100,
              changePercent: Math.round(changePercent * 100) / 100,
              volume,
              marketCap: marketCap,
              peRatio: peRatio ? Math.round(peRatio * 100) / 100 : undefined,
              eps: eps ? Math.round(eps * 100) / 100 : undefined,
              week52High: quoteData.fiftyTwoWeekHigh,
              week52Low: quoteData.fiftyTwoWeekLow,
              lastUpdated: new Date()
            };
          } else {
            throw new Error('No valid quote data from yahoo-finance2 package');
          }
        } catch (error) {
          logger.warn('Yahoo Finance package failed, falling back to enhanced HTTP', { symbol, error });
          // Fall through to enhanced HTTP method
        }
      }

      // Enhanced HTTP fallback method with financial metrics
      try {
        // Get basic quote data
        const chartUrl = `https://query1.finance.yahoo.com/v8/finance/chart/${symbol.toUpperCase()}`;
        const chartData = await this.makeYahooRequest(chartUrl);
        
        if (!chartData.chart?.result?.[0]) {
          throw new AppError(ErrorCode.RESOURCE_NOT_FOUND, `Stock ${symbol} not found`, 404);
        }

        const result = chartData.chart.result[0];
        const meta = result.meta;
        
        if (!meta) {
          throw new AppError(ErrorCode.RESOURCE_NOT_FOUND, `Invalid data for ${symbol}`, 404);
        }

        const price = meta.regularMarketPrice || 0;
        const previousClose = meta.previousClose || price;
        const change = price - previousClose;
        const changePercent = previousClose > 0 ? (change / previousClose) * 100 : 0;

        // Try to get enhanced financial data using multiple approaches
        let marketCap = undefined;
        let peRatio = undefined;
        let eps = undefined;

        // First, check if the chart metadata has any financial data
        if (meta.marketCap) {
          marketCap = meta.marketCap;
        }
        if (meta.trailingPE) {
          peRatio = meta.trailingPE;
        }
        if (meta.epsTrailingTwelveMonths) {
          eps = meta.epsTrailingTwelveMonths;
        }

        // If Yahoo Finance enhanced endpoints are not available, use fallback data for major stocks
        if (!marketCap || !peRatio || !eps) {
          const fallbackData = this.getFallbackFinancialData(symbol.toUpperCase(), price);
          
          if (!marketCap && fallbackData.marketCap) {
            marketCap = fallbackData.marketCap;
          }
          if (!peRatio && fallbackData.peRatio) {
            peRatio = fallbackData.peRatio;
          }
          if (!eps && fallbackData.eps) {
            eps = fallbackData.eps;
          }
        }

        // If we still don't have market cap, try to estimate it from shares outstanding and price
        if (!marketCap && meta.sharesOutstanding && price > 0) {
          marketCap = meta.sharesOutstanding * price;
          logger.debug('Estimated market cap from shares outstanding', { symbol, marketCap, sharesOutstanding: meta.sharesOutstanding, price });
        }

        // Calculate missing metrics if we have some data
        if (marketCap && eps && !peRatio && eps > 0) {
          peRatio = price / eps;
          logger.debug('Calculated P/E ratio from price and EPS', { symbol, peRatio, price, eps });
        } else if (peRatio && eps && !marketCap) {
          // Estimate market cap using P/E ratio and EPS
          const estimatedEarnings = eps * (marketCap ? marketCap / price : 1000000000); // Rough estimate
          marketCap = peRatio * estimatedEarnings;
          logger.debug('Estimated market cap from P/E and EPS', { symbol, marketCap, peRatio, eps });
        }

        // Log what we were able to retrieve
        if (marketCap || peRatio || eps) {
          logger.info('Enhanced financial data retrieved', { symbol, marketCap, peRatio, eps, source: 'fallback_calculation' });
        } else {
          logger.debug('No enhanced financial data available', { symbol });
        }

        return {
          symbol: symbol.toUpperCase(),
          price: Math.round(price * 100) / 100,
          change: Math.round(change * 100) / 100,
          changePercent: Math.round(changePercent * 100) / 100,
          volume: meta.regularMarketVolume || 0,
          marketCap: marketCap,
          peRatio: peRatio ? Math.round(peRatio * 100) / 100 : undefined,
          eps: eps ? Math.round(eps * 100) / 100 : undefined,
          week52High: meta.fiftyTwoWeekHigh,
          week52Low: meta.fiftyTwoWeekLow,
          lastUpdated: new Date()
        };
      } catch (error) {
        logger.error('Failed to fetch stock quote', { symbol, error });
        if (error instanceof AppError) throw error;
        throw new AppError(ErrorCode.EXTERNAL_API_ERROR, `Failed to fetch quote for ${symbol}`, 500);
      }
    });
  }

  async getCompanyProfile(symbol: string): Promise<CompanyProfile> {
    const cacheKey = `profile:${symbol.toUpperCase()}`;
    
    return this.withCache(cacheKey, async () => {
      if (this.usePackage && yahooFinance) {
        try {
          const [quote, assetProfile] = await Promise.allSettled([
            yahooFinance.quote(symbol.toUpperCase()),
            yahooFinance.quoteSummary(symbol.toUpperCase(), { modules: ['assetProfile'] })
          ]);

          if (quote.status === 'fulfilled' && quote.value) {
            const quoteData = quote.value;
            const profileData = assetProfile.status === 'fulfilled' ? assetProfile.value?.assetProfile : null;

            return {
              symbol: symbol.toUpperCase(),
              name: quoteData.longName || quoteData.shortName || symbol.toUpperCase(),
              marketCapitalization: quoteData.marketCap || 0,
              shareOutstanding: quoteData.sharesOutstanding || 0,
              country: profileData?.country || 'Unknown',
              currency: quoteData.currency || 'USD',
              exchange: quoteData.fullExchangeName || quoteData.exchange || 'Unknown',
              ipo: '',
              weburl: profileData?.website || '',
              logo: '',
              finnhubIndustry: profileData?.industry || profileData?.sector || 'Unknown'
            };
          }
        } catch (error) {
          logger.warn('Yahoo Finance package failed for profile, falling back to HTTP', { symbol, error });
        }
      }

      // HTTP fallback - get basic info from quote
      try {
        const quote = await this.getStockQuote(symbol);
        return {
          symbol: symbol.toUpperCase(),
          name: symbol.toUpperCase(),
          marketCapitalization: quote.marketCap || 0,
          shareOutstanding: 0,
          country: 'Unknown',
          currency: 'USD',
          exchange: 'Unknown',
          ipo: '',
          weburl: '',
          logo: '',
          finnhubIndustry: 'Unknown'
        };
      } catch (error) {
        logger.error('Failed to fetch company profile', { symbol, error });
        if (error instanceof AppError) throw error;
        throw new AppError(ErrorCode.EXTERNAL_API_ERROR, `Failed to fetch profile for ${symbol}`, 500);
      }
    });
  }

  async getEarningsData(symbol: string): Promise<EarningsData | null> {
    const cacheKey = `earnings:${symbol.toUpperCase()}`;
    
    return this.withCache(cacheKey, async () => {
      if (this.usePackage && yahooFinance) {
        try {
          const earnings = await yahooFinance.quoteSummary(symbol.toUpperCase(), { 
            modules: ['earnings', 'defaultKeyStatistics'] 
          });

          if (earnings?.defaultKeyStatistics?.trailingEps) {
            const eps = earnings.defaultKeyStatistics.trailingEps;
            const currentYear = new Date().getFullYear();
            const currentQuarter = Math.ceil((new Date().getMonth() + 1) / 3);

            let epsEstimate = eps;
            if (earnings.earnings?.earningsChart?.quarterly?.length) {
              const latestQuarter = earnings.earnings.earningsChart.quarterly[earnings.earnings.earningsChart.quarterly.length - 1];
              epsEstimate = latestQuarter.estimate?.raw || eps;
            }

            return {
              symbol: symbol.toUpperCase(),
              eps: Math.round(eps * 100) / 100,
              epsEstimate: Math.round(epsEstimate * 100) / 100,
              quarter: currentQuarter,
              year: currentYear,
              date: new Date().toISOString().split('T')[0]
            };
          }
        } catch (error) {
          logger.warn('Yahoo Finance package failed for earnings', { symbol, error });
        }
      }

      // No reliable HTTP fallback for earnings data
      logger.debug(`No earnings data available for ${symbol}`);
      return null;
    });
  }

  async searchStocks(query: string): Promise<StockSearchResult[]> {
    const cacheKey = `search:${query}`;
    
    return this.withCache(cacheKey, async () => {
      if (this.usePackage && yahooFinance) {
        try {
          const results = await yahooFinance.search(query, { quotesCount: 10 });
          
          if (results.quotes && results.quotes.length > 0) {
            return results.quotes.map((quote: any) => ({
              symbol: quote.symbol,
              name: quote.longname || quote.shortname || quote.symbol,
              exchange: quote.exchDisp || quote.exchange || 'Unknown',
              type: quote.quoteType || 'EQUITY'
            }));
          }
        } catch (error) {
          logger.warn('Yahoo Finance package failed for search, falling back to HTTP', { query, error });
        }
      }

      // HTTP fallback
      try {
        const url = `https://query1.finance.yahoo.com/v1/finance/search?q=${encodeURIComponent(query)}&quotesCount=10`;
        const data = await this.makeYahooRequest(url);
        
        if (!data.quotes || data.quotes.length === 0) {
          return [];
        }

        return data.quotes.map((quote: any) => ({
          symbol: quote.symbol,
          name: quote.longname || quote.shortname || quote.symbol,
          exchange: quote.exchDisp || quote.exchange || 'Unknown',
          type: quote.quoteType || 'EQUITY'
        }));
      } catch (error) {
        logger.error('Stock search failed', { error, query });
        throw new AppError(ErrorCode.EXTERNAL_API_ERROR, 'Stock search failed', 500);
      }
    });
  }

  async getStockChart(symbol: string, timeframe: string = '1D'): Promise<ChartDataPoint[]> {
    const cacheKey = `chart:${symbol.toUpperCase()}:${timeframe}`;
    
    return this.withCache(cacheKey, async () => {
      if (this.usePackage && yahooFinance) {
        try {
          let period1: Date;
          let interval: '1m' | '2m' | '5m' | '15m' | '30m' | '60m' | '90m' | '1h' | '1d' | '5d' | '1wk' | '1mo' | '3mo';

          const now = new Date();
          
          switch (timeframe) {
            case '1D':
              period1 = new Date(now.getTime() - 24 * 60 * 60 * 1000);
              interval = '5m';
              break;
            case '1W':
              period1 = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
              interval = '30m';
              break;
            case '1M':
              period1 = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
              interval = '1d';
              break;
            case '1Y':
              period1 = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);
              interval = '1wk';
              break;
            default:
              period1 = new Date(now.getTime() - 24 * 60 * 60 * 1000);
              interval = '5m';
          }

          const result = await yahooFinance.chart(symbol.toUpperCase(), {
            period1,
            period2: now,
            interval
          });

          if (result.quotes && result.quotes.length > 0) {
            return result.quotes.map((quote: any) => ({
              timestamp: new Date(quote.date),
              open: quote.open || 0,
              high: quote.high || 0,
              low: quote.low || 0,
              close: quote.close || 0,
              volume: quote.volume || 0
            })).filter((point: ChartDataPoint) => 
              point.open > 0 && point.high > 0 && point.low > 0 && point.close > 0
            );
          }
        } catch (error) {
          logger.warn('Yahoo Finance package failed for chart, falling back to HTTP', { symbol, timeframe, error });
        }
      }

      // HTTP fallback
      try {
        let range: string;
        let interval: string;

        switch (timeframe) {
          case '1D':
            range = '1d';
            interval = '5m';
            break;
          case '1W':
            range = '5d';
            interval = '30m';
            break;
          case '1M':
            range = '1mo';
            interval = '1d';
            break;
          case '1Y':
            range = '1y';
            interval = '1wk';
            break;
          default:
            range = '1d';
            interval = '5m';
        }

        const url = `https://query1.finance.yahoo.com/v8/finance/chart/${symbol.toUpperCase()}?range=${range}&interval=${interval}`;
        const data = await this.makeYahooRequest(url);

        if (!data.chart?.result?.[0]?.indicators?.quote?.[0]) {
          throw new AppError(ErrorCode.EXTERNAL_API_ERROR, 'No chart data available', 404);
        }

        const result = data.chart.result[0];
        const timestamps = result.timestamp;
        const quote = result.indicators.quote[0];

        if (!timestamps || !quote.open || !quote.high || !quote.low || !quote.close || !quote.volume) {
          throw new AppError(ErrorCode.EXTERNAL_API_ERROR, 'Invalid chart data format', 500);
        }

        const chartData: ChartDataPoint[] = [];
        for (let i = 0; i < timestamps.length; i++) {
          if (quote.open[i] && quote.high[i] && quote.low[i] && quote.close[i]) {
            chartData.push({
              timestamp: new Date(timestamps[i] * 1000),
              open: quote.open[i],
              high: quote.high[i],
              low: quote.low[i],
              close: quote.close[i],
              volume: quote.volume[i] || 0
            });
          }
        }

        return chartData;
      } catch (error) {
        logger.error('Stock chart failed', { error, symbol, timeframe });
        if (error instanceof AppError) throw error;
        throw new AppError(ErrorCode.EXTERNAL_API_ERROR, `Failed to fetch chart for ${symbol}`, 500);
      }
    });
  }

  async getMarketOverview(): Promise<MarketOverview> {
    const cacheKey = 'market-overview';
    
    return this.withCache(cacheKey, async () => {
      try {
        // Fetch major indices
        const indicesPromises = this.MAJOR_INDICES.map(async index => {
          try {
            const quote = await this.getStockQuote(index.symbol);
            return {
              name: index.name,
              value: quote.price,
              change: quote.change,
              changePercent: quote.changePercent
            };
          } catch (error) {
            logger.warn(`Failed to fetch index ${index.symbol}`, { error });
            return {
              name: index.name,
              value: 0,
              change: 0,
              changePercent: 0
            };
          }
        });

        // Fetch watchlist companies for top gainers/losers/most active
        const watchlistPromises = this.WATCHLIST_COMPANIES.map(async symbol => {
          try {
            return await this.getStockQuote(symbol);
          } catch (error) {
            logger.warn(`Failed to fetch watchlist stock ${symbol}`, { error });
            return null;
          }
        });

        const [indices, watchlistResults] = await Promise.all([
          Promise.all(indicesPromises),
          Promise.all(watchlistPromises)
        ]);

        const validQuotes = watchlistResults.filter((quote): quote is StockQuote => quote !== null);

        if (validQuotes.length === 0) {
          throw new AppError(ErrorCode.EXTERNAL_API_ERROR, 'Failed to fetch market data', 500);
        }

        // Sort quotes by performance
        const sortedByChange = [...validQuotes].sort((a, b) => b.changePercent - a.changePercent);
        const sortedByVolume = [...validQuotes].sort((a, b) => (b.volume || 0) - (a.volume || 0));

        // Mock sector data (Yahoo Finance doesn't provide easy sector overview)
        const sectorsData = [
          { name: 'Technology', change: 2.5, changePercent: 1.8 },
          { name: 'Healthcare', change: -0.8, changePercent: -0.4 },
          { name: 'Financial', change: 1.2, changePercent: 0.9 },
          { name: 'Energy', change: -1.5, changePercent: -2.1 },
          { name: 'Consumer Discretionary', change: 0.7, changePercent: 0.5 }
        ];

        return {
          indices,
          sectors: sectorsData,
          topGainers: sortedByChange.slice(0, 3),
          topLosers: sortedByChange.slice(-3).reverse(),
          mostActive: sortedByVolume.slice(0, 3)
        };
      } catch (error) {
        logger.error('Market overview failed', { error });
        if (error instanceof AppError) throw error;
        throw new AppError(ErrorCode.EXTERNAL_API_ERROR, 'Failed to fetch market overview', 500);
      }
    }, 10 * 60 * 1000); // 10 minutes cache for market overview
  }

  isAvailable(): boolean {
    return true; // Always available with HTTP fallback
  }

  // Clear cache method for testing/maintenance
  clearCache(): void {
    this.cache.clear();
    logger.info('Market data cache cleared');
  }

  // Get cache statistics
  getCacheStats(): { size: number; keys: string[] } {
    return {
      size: this.cache.size,
      keys: Array.from(this.cache.keys())
    };
  }

  // Fallback financial data for major stocks (approximate values)
  private getFallbackFinancialData(symbol: string, currentPrice: number): { marketCap?: number; peRatio?: number; eps?: number } {
    const fallbackData: Record<string, { marketCap?: number; peRatio?: number; eps?: number; sharesOutstanding?: number }> = {
      'AAPL': { marketCap: 3900000000000, peRatio: 35.2, eps: 6.43, sharesOutstanding: 15300000000 },
      'MSFT': { marketCap: 3800000000000, peRatio: 36.8, eps: 13.05, sharesOutstanding: 7430000000 },
      'GOOGL': { marketCap: 2100000000000, peRatio: 27.3, eps: 7.47, sharesOutstanding: 5840000000 },
      'AMZN': { marketCap: 1800000000000, peRatio: 50.1, eps: 3.20, sharesOutstanding: 10700000000 },
      'TSLA': { marketCap: 800000000000, peRatio: 66.2, eps: 4.30, sharesOutstanding: 3160000000 },
      'META': { marketCap: 1400000000000, peRatio: 26.8, eps: 19.73, sharesOutstanding: 2540000000 },
      'NVDA': { marketCap: 3200000000000, peRatio: 73.2, eps: 1.29, sharesOutstanding: 24600000000 },
      'JPM': { marketCap: 600000000000, peRatio: 15.8, eps: 18.49, sharesOutstanding: 2900000000 },
      'JNJ': { marketCap: 450000000000, peRatio: 15.6, eps: 10.04, sharesOutstanding: 2380000000 },
      'V': { marketCap: 550000000000, peRatio: 33.1, eps: 8.28, sharesOutstanding: 2070000000 }
    };

    const stockData = fallbackData[symbol];
    if (!stockData) {
      return {};
    }

    // Adjust market cap based on current price if we have shares outstanding
    let adjustedMarketCap = stockData.marketCap;
    if (stockData.sharesOutstanding && currentPrice > 0) {
      adjustedMarketCap = stockData.sharesOutstanding * currentPrice;
    }

    // Adjust EPS based on current price and P/E ratio
    let adjustedEps = stockData.eps;
    if (stockData.peRatio && currentPrice > 0) {
      adjustedEps = currentPrice / stockData.peRatio;
    }

    return {
      marketCap: adjustedMarketCap,
      peRatio: stockData.peRatio,
      eps: adjustedEps
    };
  }
}

export const marketDataService = new MarketDataService();