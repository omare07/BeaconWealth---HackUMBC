import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface Stock {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  volume: number;
  marketCap: number;
  sector: string;
  industry: string;
  pe?: number;
  dividend?: number;
  beta?: number;
  high52Week?: number;
  low52Week?: number;
  lastUpdated: Date;
}

export interface StockDetails extends Stock {
  description: string;
  employees?: number;
  headquarters?: string;
  website?: string;
  ceo?: string;
  founded?: string;
  financials: {
    revenue: number;
    netIncome: number;
    grossMargin: number;
    operatingMargin: number;
    profitMargin: number;
    roe: number;
    roa: number;
    debtToEquity: number;
  };
  keyStats: {
    sharesOutstanding: number;
    floatShares: number;
    institutionalOwnership: number;
    shortInterest: number;
    avgVolume: number;
  };
}

export interface ChartData {
  timestamp: Date;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface NewsItem {
  id: string;
  title: string;
  summary: string;
  url: string;
  source: string;
  publishedAt: Date;
  sentiment?: 'positive' | 'negative' | 'neutral';
  relevanceScore?: number;
}

export interface WatchlistItem {
  symbol: string;
  addedAt: Date;
  notes?: string;
  alertPrice?: number;
  alertType?: 'above' | 'below';
}

interface ExplorerState {
  // Search and results
  searchQuery: string;
  searchResults: Stock[];
  isSearching: boolean;
  searchError: string | null;
  
  // Selected stock
  selectedStock: StockDetails | null;
  stockChart: ChartData[];
  chartTimeframe: '1D' | '5D' | '1M' | '3M' | '6M' | '1Y' | '2Y' | '5Y';
  chartType: 'line' | 'candlestick' | 'area';
  isLoadingStock: boolean;
  stockError: string | null;
  
  // News
  news: NewsItem[];
  isLoadingNews: boolean;
  newsError: string | null;
  
  // Watchlist
  watchlist: WatchlistItem[];
  isLoadingWatchlist: boolean;
  watchlistError: string | null;
  
  // Filters
  filters: {
    sector: string[];
    marketCap: {
      min: number | null;
      max: number | null;
    };
    priceRange: {
      min: number | null;
      max: number | null;
    };
    volume: {
      min: number | null;
    };
    peRatio: {
      min: number | null;
      max: number | null;
    };
    dividendYield: {
      min: number | null;
    };
  };
  
  // Sorting
  sortBy: 'symbol' | 'name' | 'price' | 'change' | 'changePercent' | 'volume' | 'marketCap';
  sortOrder: 'asc' | 'desc';
  
  // UI state
  viewMode: 'grid' | 'list';
  selectedTab: 'overview' | 'chart' | 'financials' | 'news';
  
  // Market data
  marketIndices: {
    [key: string]: {
      value: number;
      change: number;
      changePercent: number;
    };
  };
  isLoadingIndices: boolean;
  
  // Preferences
  preferences: {
    defaultTimeframe: '1D' | '5D' | '1M' | '3M' | '6M' | '1Y' | '2Y' | '5Y';
    defaultChartType: 'line' | 'candlestick' | 'area';
    autoRefresh: boolean;
    refreshInterval: number; // in seconds
    showPreMarket: boolean;
    showAfterHours: boolean;
  };
}

const initialState: ExplorerState = {
  searchQuery: '',
  searchResults: [],
  isSearching: false,
  searchError: null,
  
  selectedStock: null,
  stockChart: [],
  chartTimeframe: '1D',
  chartType: 'line',
  isLoadingStock: false,
  stockError: null,
  
  news: [],
  isLoadingNews: false,
  newsError: null,
  
  watchlist: [],
  isLoadingWatchlist: false,
  watchlistError: null,
  
  filters: {
    sector: [],
    marketCap: { min: null, max: null },
    priceRange: { min: null, max: null },
    volume: { min: null },
    peRatio: { min: null, max: null },
    dividendYield: { min: null },
  },
  
  sortBy: 'symbol',
  sortOrder: 'asc',
  
  viewMode: 'grid',
  selectedTab: 'overview',
  
  marketIndices: {},
  isLoadingIndices: false,
  
  preferences: {
    defaultTimeframe: '1D',
    defaultChartType: 'line',
    autoRefresh: true,
    refreshInterval: 30,
    showPreMarket: false,
    showAfterHours: false,
  },
};

const explorerSlice = createSlice({
  name: 'explorer',
  initialState,
  reducers: {
    // Search actions
    setSearchQuery: (state, action: PayloadAction<string>) => {
      state.searchQuery = action.payload;
    },
    
    setSearching: (state, action: PayloadAction<boolean>) => {
      state.isSearching = action.payload;
    },
    
    setSearchResults: (state, action: PayloadAction<Stock[]>) => {
      state.searchResults = action.payload;
      state.isSearching = false;
      state.searchError = null;
    },
    
    setSearchError: (state, action: PayloadAction<string | null>) => {
      state.searchError = action.payload;
      state.isSearching = false;
    },
    
    clearSearch: (state) => {
      state.searchQuery = '';
      state.searchResults = [];
      state.searchError = null;
    },
    
    // Stock details actions
    setSelectedStock: (state, action: PayloadAction<StockDetails | null>) => {
      state.selectedStock = action.payload;
      state.stockError = null;
    },
    
    setLoadingStock: (state, action: PayloadAction<boolean>) => {
      state.isLoadingStock = action.payload;
    },
    
    setStockError: (state, action: PayloadAction<string | null>) => {
      state.stockError = action.payload;
      state.isLoadingStock = false;
    },
    
    setStockChart: (state, action: PayloadAction<ChartData[]>) => {
      state.stockChart = action.payload;
    },
    
    setChartTimeframe: (state, action: PayloadAction<ExplorerState['chartTimeframe']>) => {
      state.chartTimeframe = action.payload;
    },
    
    setChartType: (state, action: PayloadAction<ExplorerState['chartType']>) => {
      state.chartType = action.payload;
    },
    
    // News actions
    setNews: (state, action: PayloadAction<NewsItem[]>) => {
      state.news = action.payload;
      state.isLoadingNews = false;
      state.newsError = null;
    },
    
    setLoadingNews: (state, action: PayloadAction<boolean>) => {
      state.isLoadingNews = action.payload;
    },
    
    setNewsError: (state, action: PayloadAction<string | null>) => {
      state.newsError = action.payload;
      state.isLoadingNews = false;
    },
    
    addNewsItem: (state, action: PayloadAction<NewsItem>) => {
      state.news.unshift(action.payload);
    },
    
    // Watchlist actions
    setWatchlist: (state, action: PayloadAction<WatchlistItem[]>) => {
      state.watchlist = action.payload;
      state.isLoadingWatchlist = false;
      state.watchlistError = null;
    },
    
    addToWatchlist: (state, action: PayloadAction<WatchlistItem>) => {
      const exists = state.watchlist.find(item => item.symbol === action.payload.symbol);
      if (!exists) {
        state.watchlist.push(action.payload);
      }
    },
    
    removeFromWatchlist: (state, action: PayloadAction<string>) => {
      state.watchlist = state.watchlist.filter(item => item.symbol !== action.payload);
    },
    
    updateWatchlistItem: (state, action: PayloadAction<{ symbol: string; updates: Partial<WatchlistItem> }>) => {
      const item = state.watchlist.find(item => item.symbol === action.payload.symbol);
      if (item) {
        Object.assign(item, action.payload.updates);
      }
    },
    
    setLoadingWatchlist: (state, action: PayloadAction<boolean>) => {
      state.isLoadingWatchlist = action.payload;
    },
    
    setWatchlistError: (state, action: PayloadAction<string | null>) => {
      state.watchlistError = action.payload;
      state.isLoadingWatchlist = false;
    },
    
    // Filter actions
    updateFilters: (state, action: PayloadAction<Partial<ExplorerState['filters']>>) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    
    clearFilters: (state) => {
      state.filters = initialState.filters;
    },
    
    // Sorting actions
    setSorting: (state, action: PayloadAction<{ sortBy: ExplorerState['sortBy']; sortOrder: ExplorerState['sortOrder'] }>) => {
      state.sortBy = action.payload.sortBy;
      state.sortOrder = action.payload.sortOrder;
    },
    
    // UI actions
    setViewMode: (state, action: PayloadAction<ExplorerState['viewMode']>) => {
      state.viewMode = action.payload;
    },
    
    setSelectedTab: (state, action: PayloadAction<ExplorerState['selectedTab']>) => {
      state.selectedTab = action.payload;
    },
    
    // Market indices actions
    setMarketIndices: (state, action: PayloadAction<ExplorerState['marketIndices']>) => {
      state.marketIndices = action.payload;
      state.isLoadingIndices = false;
    },
    
    setLoadingIndices: (state, action: PayloadAction<boolean>) => {
      state.isLoadingIndices = action.payload;
    },
    
    updateMarketIndex: (state, action: PayloadAction<{ symbol: string; data: ExplorerState['marketIndices'][string] }>) => {
      state.marketIndices[action.payload.symbol] = action.payload.data;
    },
    
    // Preferences actions
    updatePreferences: (state, action: PayloadAction<Partial<ExplorerState['preferences']>>) => {
      state.preferences = { ...state.preferences, ...action.payload };
    },
    
    // Bulk update for real-time data
    updateStockPrices: (state, action: PayloadAction<{ symbol: string; price: number; change: number; changePercent: number }[]>) => {
      action.payload.forEach(update => {
        // Update search results
        const searchResult = state.searchResults.find(stock => stock.symbol === update.symbol);
        if (searchResult) {
          searchResult.price = update.price;
          searchResult.change = update.change;
          searchResult.changePercent = update.changePercent;
          searchResult.lastUpdated = new Date();
        }
        
        // Update selected stock
        if (state.selectedStock && state.selectedStock.symbol === update.symbol) {
          state.selectedStock.price = update.price;
          state.selectedStock.change = update.change;
          state.selectedStock.changePercent = update.changePercent;
          state.selectedStock.lastUpdated = new Date();
        }
      });
    },
    
    // Reset state
    resetExplorerState: () => initialState,
  },
});

export const {
  setSearchQuery,
  setSearching,
  setSearchResults,
  setSearchError,
  clearSearch,
  setSelectedStock,
  setLoadingStock,
  setStockError,
  setStockChart,
  setChartTimeframe,
  setChartType,
  setNews,
  setLoadingNews,
  setNewsError,
  addNewsItem,
  setWatchlist,
  addToWatchlist,
  removeFromWatchlist,
  updateWatchlistItem,
  setLoadingWatchlist,
  setWatchlistError,
  updateFilters,
  clearFilters,
  setSorting,
  setViewMode,
  setSelectedTab,
  setMarketIndices,
  setLoadingIndices,
  updateMarketIndex,
  updatePreferences,
  updateStockPrices,
  resetExplorerState,
} = explorerSlice.actions;

export default explorerSlice.reducer;