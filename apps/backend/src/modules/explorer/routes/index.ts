import { Router } from 'express';
import { explorerController } from '../controllers/explorerController';
import { authenticateToken, optionalAuth } from '../../../shared/middleware/auth';
import { apiRateLimiter } from '../../../shared/middleware/rateLimiter';
import { validateRequest, validateParams } from '../../../shared/validators/requestValidator';
import { 
  createWatchlistSchema,
  addToWatchlistSchema,
  stockSymbolParamsSchema,
  watchlistParamsSchema
} from '../validators/explorerValidators';

const router = Router();

// Public market data endpoints (with optional auth for personalization)
router.get('/search', optionalAuth, apiRateLimiter, explorerController.searchStocks);
router.get('/stocks/:symbol', optionalAuth, validateParams(stockSymbolParamsSchema), explorerController.getStockDetails);
router.get('/stocks/:symbol/chart', optionalAuth, validateParams(stockSymbolParamsSchema), explorerController.getStockChart);
router.get('/stocks/:symbol/news', optionalAuth, validateParams(stockSymbolParamsSchema), explorerController.getStockNews);
router.get('/market/overview', optionalAuth, explorerController.getMarketOverview);
router.get('/market/sectors', optionalAuth, explorerController.getSectorPerformance);
router.get('/market/trending', optionalAuth, explorerController.getTrendingStocks);

// Stock analysis endpoint
router.post('/analyze', optionalAuth, apiRateLimiter, explorerController.generateStockAnalysis);

// Protected watchlist endpoints
router.get('/watchlists', authenticateToken, explorerController.getWatchlists);
router.get('/watchlists/:id', authenticateToken, validateParams(watchlistParamsSchema), explorerController.getWatchlist);
router.post('/watchlists', authenticateToken, validateRequest(createWatchlistSchema), explorerController.createWatchlist);
router.post('/watchlists/:id/stocks', authenticateToken, validateParams(watchlistParamsSchema), validateRequest(addToWatchlistSchema), explorerController.addToWatchlist);
router.delete('/watchlists/:id/stocks/:symbol', authenticateToken, validateParams(stockSymbolParamsSchema), explorerController.removeFromWatchlist);

export { router as explorerRoutes };