import { Request, Response, NextFunction } from 'express';
import { explorerService, CreateWatchlistDto, AddToWatchlistDto } from '../services/explorerService';
import { llmService } from '../../../shared/services/llmService';
import { ApiResponse } from '../../../shared/types/api';
import { logger } from '../../../shared/utils/logger';

export class ExplorerController {
  async searchStocks(req: Request, res: Response, next: NextFunction) {
    try {
      const { q: query, ...filters } = req.query;
      
      if (!query || typeof query !== 'string') {
        return res.status(400).json({
          success: false,
          error: {
            code: 'INVALID_INPUT',
            message: 'Search query is required',
            timestamp: new Date().toISOString(),
            requestId: req.id || 'unknown'
          }
        });
      }

      const results = await explorerService.searchStocks(query, filters);

      const response: ApiResponse<typeof results> = {
        success: true,
        data: results,
        meta: {
          timestamp: new Date().toISOString(),
          requestId: req.id || 'unknown'
        }
      };

      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  }

  async getStockDetails(req: Request, res: Response, next: NextFunction) {
    try {
      const { symbol } = req.params;
      const result = await explorerService.getStockDetails(symbol);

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
      next(error);
    }
  }

  async getStockChart(req: Request, res: Response, next: NextFunction) {
    try {
      const { symbol } = req.params;
      const { timeframe = '1D' } = req.query;
      
      const result = await explorerService.getStockChart(symbol, timeframe as string);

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
      next(error);
    }
  }

  async getStockNews(req: Request, res: Response, next: NextFunction) {
    try {
      const { symbol } = req.params;
      const { limit = '10' } = req.query;
      
      const result = await explorerService.getStockNews(symbol, parseInt(limit as string));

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
      next(error);
    }
  }

  async getMarketOverview(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await explorerService.getMarketOverview();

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
      next(error);
    }
  }

  async getSectorPerformance(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await explorerService.getSectorPerformance();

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
      next(error);
    }
  }

  async getTrendingStocks(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await explorerService.getTrendingStocks();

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
      next(error);
    }
  }

  // Watchlist endpoints
  async getWatchlists(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({
          success: false,
          error: {
            code: 'UNAUTHORIZED',
            message: 'User not authenticated',
            timestamp: new Date().toISOString(),
            requestId: req.id || 'unknown'
          }
        });
      }

      const result = await explorerService.getUserWatchlists(userId);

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
      next(error);
    }
  }

  async getWatchlist(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({
          success: false,
          error: {
            code: 'UNAUTHORIZED',
            message: 'User not authenticated',
            timestamp: new Date().toISOString(),
            requestId: req.id || 'unknown'
          }
        });
      }

      const { id } = req.params;
      const result = await explorerService.getWatchlist(userId, id === 'default' ? undefined : id);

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
      next(error);
    }
  }

  async createWatchlist(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({
          success: false,
          error: {
            code: 'UNAUTHORIZED',
            message: 'User not authenticated',
            timestamp: new Date().toISOString(),
            requestId: req.id || 'unknown'
          }
        });
      }

      const data: CreateWatchlistDto = req.body;
      const result = await explorerService.createWatchlist(userId, data);

      const response: ApiResponse<typeof result> = {
        success: true,
        data: result,
        meta: {
          timestamp: new Date().toISOString(),
          requestId: req.id || 'unknown'
        }
      };

      res.status(201).json(response);
    } catch (error) {
      next(error);
    }
  }

  async addToWatchlist(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({
          success: false,
          error: {
            code: 'UNAUTHORIZED',
            message: 'User not authenticated',
            timestamp: new Date().toISOString(),
            requestId: req.id || 'unknown'
          }
        });
      }

      const { id } = req.params;
      const data: AddToWatchlistDto = req.body;
      const result = await explorerService.addToWatchlist(userId, id, data);

      const response: ApiResponse<typeof result> = {
        success: true,
        data: result,
        meta: {
          timestamp: new Date().toISOString(),
          requestId: req.id || 'unknown'
        }
      };

      res.status(201).json(response);
    } catch (error) {
      next(error);
    }
  }

  async removeFromWatchlist(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({
          success: false,
          error: {
            code: 'UNAUTHORIZED',
            message: 'User not authenticated',
            timestamp: new Date().toISOString(),
            requestId: req.id || 'unknown'
          }
        });
      }

      const { id, symbol } = req.params;
      await explorerService.removeFromWatchlist(userId, id, symbol);

      const response: ApiResponse<{ message: string }> = {
        success: true,
        data: { message: 'Stock removed from watchlist successfully' },
        meta: {
          timestamp: new Date().toISOString(),
          requestId: req.id || 'unknown'
        }
      };

      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  }

  async generateStockAnalysis(req: Request, res: Response, next: NextFunction) {
    try {
      const { symbol } = req.body;
      
      if (!symbol || typeof symbol !== 'string') {
        return res.status(400).json({
          success: false,
          error: {
            code: 'INVALID_INPUT',
            message: 'Stock symbol is required',
            timestamp: new Date().toISOString(),
            requestId: req.id || 'unknown'
          }
        });
      }

      // Get current stock details
      const stockDetails = await explorerService.getStockDetails(symbol.toUpperCase());
      
      // Generate AI analysis
      const analysisResponse = await llmService.generateStockAnalysis({
        symbol: stockDetails.symbol,
        name: stockDetails.symbol, // API might not have full name
        price: stockDetails.price,
        change: stockDetails.change,
        changePercent: stockDetails.changePercent,
        volume: stockDetails.volume || 0,
        marketCap: stockDetails.marketCap,
        peRatio: stockDetails.peRatio,
        eps: stockDetails.eps,
        week52High: stockDetails.week52High,
        week52Low: stockDetails.week52Low
      });

      // Return analysis data as JSON
      const response: ApiResponse<{
        symbol: string;
        name: string;
        stockData: any;
        analysis: string;
        tokens: number;
        generatedAt: string;
      }> = {
        success: true,
        data: {
          symbol: stockDetails.symbol,
          name: stockDetails.symbol,
          stockData: {
            price: stockDetails.price,
            change: stockDetails.change,
            changePercent: stockDetails.changePercent,
            volume: stockDetails.volume || 0,
            marketCap: stockDetails.marketCap,
            peRatio: stockDetails.peRatio,
            eps: stockDetails.eps,
            week52High: stockDetails.week52High,
            week52Low: stockDetails.week52Low
          },
          analysis: analysisResponse.content,
          tokens: analysisResponse.tokens,
          generatedAt: new Date().toISOString()
        },
        meta: {
          timestamp: new Date().toISOString(),
          requestId: req.id || 'unknown'
        }
      };

      res.status(200).json(response);

      logger.info('Stock analysis generated and sent', {
        symbol: symbol.toUpperCase(),
        analysisLength: analysisResponse.content.length,
        tokens: analysisResponse.tokens
      });

    } catch (error) {
      logger.error('Generate stock analysis failed', { error, symbol: req.body?.symbol });
      next(error);
    }
  }
}

export const explorerController = new ExplorerController();