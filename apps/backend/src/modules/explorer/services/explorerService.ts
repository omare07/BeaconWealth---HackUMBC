import { supabase, dbHelpers } from '../../../shared/services/database';
import { marketDataService, StockQuote, StockSearchResult, ChartDataPoint, MarketOverview } from '../../../shared/services/marketDataService';
import { AppError, ErrorCode } from '../../../shared/middleware/errorHandler';
import { PaginationDto, PaginationMeta } from '../../../shared/types/api';
import { logger } from '../../../shared/utils/logger';

export interface WatchlistItem {
  id: string;
  symbol: string;
  addedPrice?: number;
  notes?: string;
  alerts: any;
  position: number;
  createdAt: Date;
  currentQuote?: StockQuote;
}

export interface WatchlistSummary {
  id: string;
  name: string;
  description?: string;
  isDefault: boolean;
  itemCount: number;
  createdAt: Date;
}

export interface CreateWatchlistDto {
  name: string;
  description?: string;
  isDefault?: boolean;
}

export interface AddToWatchlistDto {
  symbol: string;
  notes?: string;
  alerts?: any;
}

export class ExplorerService {
  async searchStocks(query: string, filters?: any): Promise<StockSearchResult[]> {
    try {
      const results = await marketDataService.searchStocks(query);
      
      // Apply filters if provided
      if (filters) {
        // Add filtering logic here based on filters
        // For now, just return the results
      }

      logger.info('Stock search completed', { query, resultCount: results.length });
      return results;
    } catch (error) {
      logger.error('Stock search failed', { error, query });
      throw error;
    }
  }

  async getStockDetails(symbol: string): Promise<StockQuote> {
    try {
      const quote = await marketDataService.getStockQuote(symbol);
      
      logger.info('Stock details retrieved', { symbol });
      return quote;
    } catch (error) {
      logger.error('Get stock details failed', { error, symbol });
      throw error;
    }
  }

  async getStockChart(symbol: string, timeframe: string = '1D'): Promise<ChartDataPoint[]> {
    try {
      const chartData = await marketDataService.getStockChart(symbol, timeframe);
      
      logger.info('Stock chart retrieved', { symbol, timeframe, dataPoints: chartData.length });
      return chartData;
    } catch (error) {
      logger.error('Get stock chart failed', { error, symbol, timeframe });
      throw error;
    }
  }

  async getStockNews(symbol: string, limit: number = 10): Promise<any[]> {
    try {
      // Mock news data for now
      const mockNews = [
        {
          id: '1',
          title: `${symbol} Reports Strong Quarterly Earnings`,
          summary: 'Company exceeds analyst expectations with robust revenue growth.',
          url: 'https://example.com/news/1',
          source: 'Financial Times',
          publishedAt: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
          sentiment: 'positive'
        },
        {
          id: '2',
          title: `Market Analysis: ${symbol} Stock Outlook`,
          summary: 'Analysts provide mixed signals on future performance.',
          url: 'https://example.com/news/2',
          source: 'Reuters',
          publishedAt: new Date(Date.now() - 6 * 60 * 60 * 1000), // 6 hours ago
          sentiment: 'neutral'
        },
        {
          id: '3',
          title: `${symbol} Announces New Product Launch`,
          summary: 'Innovation drives company forward in competitive market.',
          url: 'https://example.com/news/3',
          source: 'Bloomberg',
          publishedAt: new Date(Date.now() - 12 * 60 * 60 * 1000), // 12 hours ago
          sentiment: 'positive'
        }
      ];

      return mockNews.slice(0, limit);
    } catch (error) {
      logger.error('Get stock news failed', { error, symbol });
      throw error;
    }
  }

  async getMarketOverview(): Promise<MarketOverview> {
    try {
      const overview = await marketDataService.getMarketOverview();
      
      logger.info('Market overview retrieved');
      return overview;
    } catch (error) {
      logger.error('Get market overview failed', { error });
      throw error;
    }
  }

  async getSectorPerformance(): Promise<any[]> {
    try {
      // Mock sector data
      const sectors = [
        { name: 'Technology', change: 2.5, changePercent: 1.8, marketCap: 15000000000000 },
        { name: 'Healthcare', change: -0.8, changePercent: -0.4, marketCap: 8000000000000 },
        { name: 'Financial Services', change: 1.2, changePercent: 0.9, marketCap: 12000000000000 },
        { name: 'Energy', change: -1.5, changePercent: -2.1, marketCap: 3000000000000 },
        { name: 'Consumer Discretionary', change: 0.7, changePercent: 0.5, marketCap: 6000000000000 },
        { name: 'Industrials', change: 0.3, changePercent: 0.2, marketCap: 5000000000000 },
        { name: 'Materials', change: -0.2, changePercent: -0.1, marketCap: 2000000000000 },
        { name: 'Utilities', change: 0.1, changePercent: 0.05, marketCap: 1500000000000 },
        { name: 'Real Estate', change: 0.4, changePercent: 0.3, marketCap: 1800000000000 },
        { name: 'Communication Services', change: 1.8, changePercent: 1.2, marketCap: 4000000000000 }
      ];

      return sectors;
    } catch (error) {
      logger.error('Get sector performance failed', { error });
      throw error;
    }
  }

  async getTrendingStocks(): Promise<StockQuote[]> {
    try {
      const trendingSymbols = ['AAPL', 'GOOGL', 'MSFT', 'AMZN', 'TSLA', 'META', 'NVDA', 'JPM', 'JNJ', 'V'];
      const quotes = await Promise.all(
        trendingSymbols.map(symbol => marketDataService.getStockQuote(symbol))
      );

      return quotes;
    } catch (error) {
      logger.error('Get trending stocks failed', { error });
      throw error;
    }
  }

  // Watchlist management
  async getUserWatchlists(userId: string): Promise<WatchlistSummary[]> {
    try {
      // Get watchlists with item counts
      const { data: watchlists, error } = await supabase
        .from('watchlists')
        .select(`
          id,
          name,
          description,
          is_default,
          created_at,
          watchlist_items(count)
        `)
        .eq('user_id', userId)
        .order('is_default', { ascending: false })
        .order('created_at', { ascending: false });

      if (error) throw error;

      return (watchlists || []).map((watchlist: any) => ({
        id: watchlist.id,
        name: watchlist.name,
        description: watchlist.description || undefined,
        isDefault: watchlist.is_default,
        itemCount: watchlist.watchlist_items?.length || 0,
        createdAt: new Date(watchlist.created_at)
      }));
    } catch (error) {
      logger.error('Get user watchlists failed', { error, userId });
      throw error;
    }
  }

  async getWatchlist(userId: string, watchlistId?: string): Promise<WatchlistItem[]> {
    try {
      let watchlist;

      if (watchlistId) {
        const { data, error } = await supabase
          .from('watchlists')
          .select(`
            id,
            name,
            watchlist_items(*)
          `)
          .eq('id', watchlistId)
          .eq('user_id', userId)
          .single();

        if (error || !data) {
          throw new AppError(ErrorCode.RESOURCE_NOT_FOUND, 'Watchlist not found', 404);
        }
        watchlist = data;
      } else {
        // Get default watchlist
        const { data, error } = await supabase
          .from('watchlists')
          .select(`
            id,
            name,
            watchlist_items(*)
          `)
          .eq('user_id', userId)
          .eq('is_default', true)
          .single();

        if (error || !data) {
          // If no default watchlist, create one
          const { data: newWatchlist, error: createError } = await supabase
            .from('watchlists')
            .insert({
              user_id: userId,
              name: 'My Watchlist',
              is_default: true,
              is_public: false
            })
            .select(`
              id,
              name,
              watchlist_items(*)
            `)
            .single();

          if (createError) throw createError;
          watchlist = newWatchlist;
        } else {
          watchlist = data;
        }
      }

      // Get current quotes for all symbols
      const items = watchlist.watchlist_items || [];
      const itemsWithQuotes = await Promise.all(
        items.map(async (item: any) => {
          try {
            const currentQuote = await marketDataService.getStockQuote(item.symbol);
            return {
              id: item.id,
              symbol: item.symbol,
              addedPrice: item.added_price ? parseFloat(item.added_price.toString()) : undefined,
              notes: item.notes || undefined,
              alerts: item.alerts,
              position: item.position,
              createdAt: new Date(item.created_at),
              currentQuote
            };
          } catch (error) {
            logger.warn('Failed to get quote for watchlist item', { symbol: item.symbol, error });
            return {
              id: item.id,
              symbol: item.symbol,
              addedPrice: item.added_price ? parseFloat(item.added_price.toString()) : undefined,
              notes: item.notes || undefined,
              alerts: item.alerts,
              position: item.position,
              createdAt: new Date(item.created_at)
            };
          }
        })
      );

      return itemsWithQuotes.sort((a, b) => a.position - b.position);
    } catch (error) {
      logger.error('Get watchlist failed', { error, userId, watchlistId });
      throw error;
    }
  }

  async createWatchlist(userId: string, data: CreateWatchlistDto): Promise<WatchlistSummary> {
    try {
      // If this is set as default, unset other defaults
      if (data.isDefault) {
        const { error: updateError } = await supabase
          .from('watchlists')
          .update({ is_default: false })
          .eq('user_id', userId)
          .eq('is_default', true);

        if (updateError) throw updateError;
      }

      const { data: watchlist, error } = await supabase
        .from('watchlists')
        .insert({
          user_id: userId,
          name: data.name,
          description: data.description,
          is_default: data.isDefault || false,
          is_public: false
        })
        .select()
        .single();

      if (error) throw error;

      logger.info('Watchlist created', { userId, watchlistId: watchlist.id });

      return {
        id: watchlist.id,
        name: watchlist.name,
        description: watchlist.description || undefined,
        isDefault: watchlist.is_default,
        itemCount: 0,
        createdAt: new Date(watchlist.created_at)
      };
    } catch (error) {
      logger.error('Create watchlist failed', { error, userId, data });
      throw error;
    }
  }

  async addToWatchlist(userId: string, watchlistId: string, data: AddToWatchlistDto): Promise<WatchlistItem> {
    try {
      // Verify watchlist ownership
      const { data: watchlist, error: watchlistError } = await supabase
        .from('watchlists')
        .select('id')
        .eq('id', watchlistId)
        .eq('user_id', userId)
        .single();

      if (watchlistError || !watchlist) {
        throw new AppError(ErrorCode.RESOURCE_NOT_FOUND, 'Watchlist not found', 404);
      }

      // Check if symbol already exists in watchlist
      const { data: existingItem, error: existingError } = await supabase
        .from('watchlist_items')
        .select('id')
        .eq('watchlist_id', watchlistId)
        .eq('symbol', data.symbol.toUpperCase())
        .single();

      if (existingItem) {
        throw new AppError(ErrorCode.RESOURCE_ALREADY_EXISTS, 'Stock already in watchlist', 409);
      }

      // Get current stock price
      let currentPrice;
      try {
        const quote = await marketDataService.getStockQuote(data.symbol);
        currentPrice = quote.price;
      } catch (error) {
        logger.warn('Could not get current price for watchlist item', { symbol: data.symbol });
      }

      // Get next position
      const { data: lastItem, error: positionError } = await supabase
        .from('watchlist_items')
        .select('position')
        .eq('watchlist_id', watchlistId)
        .order('position', { ascending: false })
        .limit(1)
        .single();

      const position = (lastItem?.position || 0) + 1;

      const { data: item, error: insertError } = await supabase
        .from('watchlist_items')
        .insert({
          watchlist_id: watchlistId,
          symbol: data.symbol.toUpperCase(),
          added_price: currentPrice,
          notes: data.notes,
          alerts: data.alerts || {},
          position
        })
        .select()
        .single();

      if (insertError) throw insertError;

      logger.info('Stock added to watchlist', { userId, watchlistId, symbol: data.symbol });

      return {
        id: item.id,
        symbol: item.symbol,
        addedPrice: item.added_price ? parseFloat(item.added_price.toString()) : undefined,
        notes: item.notes || undefined,
        alerts: item.alerts,
        position: item.position,
        createdAt: new Date(item.created_at)
      };
    } catch (error) {
      logger.error('Add to watchlist failed', { error, userId, watchlistId, data });
      throw error;
    }
  }

  async removeFromWatchlist(userId: string, watchlistId: string, symbol: string): Promise<void> {
    try {
      // Verify watchlist ownership
      const { data: watchlist, error: watchlistError } = await supabase
        .from('watchlists')
        .select('id')
        .eq('id', watchlistId)
        .eq('user_id', userId)
        .single();

      if (watchlistError || !watchlist) {
        throw new AppError(ErrorCode.RESOURCE_NOT_FOUND, 'Watchlist not found', 404);
      }

      const { error, count } = await supabase
        .from('watchlist_items')
        .delete({ count: 'exact' })
        .eq('watchlist_id', watchlistId)
        .eq('symbol', symbol.toUpperCase());

      if (error) throw error;

      if (count === 0) {
        throw new AppError(ErrorCode.RESOURCE_NOT_FOUND, 'Stock not found in watchlist', 404);
      }

      logger.info('Stock removed from watchlist', { userId, watchlistId, symbol });
    } catch (error) {
      logger.error('Remove from watchlist failed', { error, userId, watchlistId, symbol });
      throw error;
    }
  }
}

export const explorerService = new ExplorerService();