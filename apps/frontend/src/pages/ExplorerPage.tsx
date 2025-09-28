import React, { useState, useEffect } from 'react';
import {
  MagnifyingGlassIcon,
  ChartBarIcon,
  ArrowTrendingUpIcon,
  ArrowTrendingDownIcon,
  StarIcon,
  PlusIcon,
  EyeIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline';
import { StarIcon as StarSolidIcon } from '@heroicons/react/24/solid';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Button } from '../components/common/Button';
import { Input } from '../components/common/Input';
import { Card, StatCard } from '../components/common/Card';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { Modal } from '../components/common/Modal';
import { MarkdownRenderer } from '../components/common/MarkdownRenderer';
import {
  useSearchStocksQuery,
  useGetStockDetailsQuery,
  useGetStockChartQuery,
  useGetMarketOverviewQuery,
  useGetTrendingStocksQuery,
  useGenerateStockAnalysisMutation
} from '../store/api/explorerApi';
import {
  TRowePriceColors,
  ChartTheme,
  getPerformanceColor,
  formatCurrency
} from '../constants/chartTheme';

interface Stock {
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
}

interface ChartData {
  timestamp: string;
  price: number;
  date: string;
  volume?: number;
}

interface ApiError {
  message: string;
}

// Helper function to format market cap with improved formatting
// Our backend returns full market cap values (not in millions)
const formatMarketCap = (marketCap?: number): string => {
  if (marketCap === null || marketCap === undefined) return 'N/A';
  if (marketCap === 0) return '$0';
  
  if (marketCap >= 1e12) {
    const value = marketCap / 1e12;
    return `$${value >= 10 ? value.toFixed(0) : value.toFixed(1)}T`;
  } else if (marketCap >= 1e9) {
    const value = marketCap / 1e9;
    return `$${value >= 10 ? value.toFixed(0) : value.toFixed(1)}B`;
  } else if (marketCap >= 1e6) {
    const value = marketCap / 1e6;
    return `$${value >= 10 ? value.toFixed(0) : value.toFixed(1)}M`;
  } else if (marketCap >= 1e3) {
    const value = marketCap / 1e3;
    return `$${value >= 10 ? value.toFixed(0) : value.toFixed(1)}K`;
  } else {
    return `$${marketCap.toLocaleString()}`;
  }
};

// Helper function to convert backend chart data to frontend format
const convertChartData = (backendData: any[]): ChartData[] => {
  return backendData.map((point: any) => {
    const date = new Date(point.timestamp);
    let formattedDate: string;
    
    // Format date based on how recent it is
    const now = new Date();
    const diffHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);
    
    if (diffHours < 24) {
      formattedDate = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } else if (diffHours < 168) { // Less than a week
      formattedDate = date.toLocaleDateString([], { weekday: 'short' });
    } else {
      formattedDate = date.toLocaleDateString([], { month: 'short', day: 'numeric' });
    }
    
    return {
      timestamp: point.timestamp,
      price: point.close, // Use close price for the chart
      date: formattedDate,
      volume: point.volume
    };
  });
};

const TIMEFRAMES = [
  { label: '1D', value: '1D' },
  { label: '1W', value: '1W' },
  { label: '1M', value: '1M' },
  { label: '3M', value: '3M' },
  { label: '1Y', value: '1Y' },
];


export default function ExplorerPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStock, setSelectedStock] = useState<Stock | null>(null);
  const [selectedTimeframe, setSelectedTimeframe] = useState('1M');
  const [watchlist, setWatchlist] = useState<string[]>(['AAPL', 'MSFT']);
  const [chartData, setChartData] = useState<ChartData[]>([]);
  const [analysisModalOpen, setAnalysisModalOpen] = useState(false);
  const [analysisData, setAnalysisData] = useState<{
    symbol: string;
    analysis: string;
    stockData: any;
  } | null>(null);

  // Stock analysis mutation
  const [generateAnalysis, { isLoading: isGeneratingAnalysis }] = useGenerateStockAnalysisMutation();

  // API queries
  const { data: searchResults, isLoading: isSearching, error: searchError } = useSearchStocksQuery(searchQuery, {
    skip: searchQuery.length < 2
  });
  
  const { data: marketOverview, isLoading: isLoadingMarket, error: marketError } = useGetMarketOverviewQuery();
  
  const { data: trendingStocks, isLoading: isLoadingTrending, error: trendingError } = useGetTrendingStocksQuery();
  
  const { data: stockDetails, isLoading: isLoadingStock, error: stockError } = useGetStockDetailsQuery(
    selectedStock?.symbol || '',
    { skip: !selectedStock }
  );
  
  const { data: chartDataResponse, isLoading: isLoadingChart, error: chartError } = useGetStockChartQuery(
    { symbol: selectedStock?.symbol || '', timeframe: selectedTimeframe },
    { skip: !selectedStock }
  );

  // Convert search results to Stock format
  const convertedSearchResults: Stock[] = React.useMemo(() => {
    if (!searchResults?.data) return [];
    return searchResults.data.map((result: any) => ({
      symbol: result.symbol,
      name: result.name,
      price: 0, // Will be populated when selected
      change: 0,
      changePercent: 0,
      volume: 0,
      marketCap: 0
    }));
  }, [searchResults]);

  // Convert trending stocks to Stock format
  const convertedTrendingStocks: Stock[] = React.useMemo(() => {
    if (!trendingStocks?.data) return [];
    return trendingStocks.data.slice(0, 3).map((stock: any) => ({
      symbol: stock.symbol,
      name: stock.symbol, // API might not have full name
      price: stock.price,
      change: stock.change,
      changePercent: stock.changePercent,
      volume: stock.volume || 0,
      marketCap: stock.marketCap
    }));
  }, [trendingStocks]);

  // Update chart data when API response changes
  useEffect(() => {
    if (chartDataResponse?.data) {
      const convertedData = convertChartData(chartDataResponse.data);
      setChartData(convertedData);
    }
  }, [chartDataResponse]);

  // Update selected stock with detailed data when available
  useEffect(() => {
    if (stockDetails?.data && selectedStock) {
      setSelectedStock({
        ...selectedStock,
        price: stockDetails.data.price,
        change: stockDetails.data.change,
        changePercent: stockDetails.data.changePercent,
        volume: stockDetails.data.volume || 0,
        marketCap: stockDetails.data.marketCap,
        peRatio: stockDetails.data.peRatio,
        eps: stockDetails.data.eps,
        week52High: stockDetails.data.week52High,
        week52Low: stockDetails.data.week52Low
      });
    }
  }, [stockDetails, selectedStock?.symbol]);

  const handleStockSelect = (stock: Stock) => {
    setSelectedStock(stock);
  };

  const toggleWatchlist = (symbol: string) => {
    setWatchlist(prev =>
      prev.includes(symbol)
        ? prev.filter(s => s !== symbol)
        : [...prev, symbol]
    );
  };

  const isInWatchlist = (symbol: string) => watchlist.includes(symbol);

  const handleGenerateAnalysis = async () => {
    if (!selectedStock) return;

    try {
      const result = await generateAnalysis({ symbol: selectedStock.symbol }).unwrap();
      
      // Set analysis data and open modal
      setAnalysisData({
        symbol: result.data.symbol,
        analysis: result.data.analysis,
        stockData: result.data.stockData
      });
      setAnalysisModalOpen(true);
    } catch (error) {
      console.error('Failed to generate analysis:', error);
      // You could add a toast notification here
    }
  };

  return (
    <div className="h-screen flex flex-col">
      {/* Header */}
      <div className="border-b border-border-primary p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <MagnifyingGlassIcon className="w-8 h-8 text-primary-500" />
            <div>
              <h1 className="display-lg font-display font-bold text-primary-600">Stock Explorer</h1>
              <p className="body-sm text-text-secondary">Research and analyze stocks with real-time data</p>
            </div>
          </div>
          
          {/* Market Overview */}
          <div className="flex space-x-4">
            {isLoadingMarket ? (
              // Loading state
              <div className="flex space-x-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="text-center">
                    <div className="w-16 h-3 bg-retro-gray animate-pulse rounded mb-1"></div>
                    <div className="w-20 h-4 bg-retro-gray animate-pulse rounded mb-1"></div>
                    <div className="w-12 h-3 bg-retro-gray animate-pulse rounded"></div>
                  </div>
                ))}
              </div>
            ) : marketError ? (
              // Error state
              <div className="text-center">
                <p className="text-xs text-neon-red font-mono">Market data unavailable</p>
              </div>
            ) : marketOverview?.data?.indices?.length > 0 ? (
              // Data loaded successfully
              marketOverview.data.indices.map((index: any, i: number) => (
                <div key={i} className="text-center">
                  <p className="text-xs text-gray-400 font-mono">{index.name || 'N/A'}</p>
                  <p className="text-sm font-retro text-white">
                    {index.value != null ? index.value.toLocaleString() : 'N/A'}
                  </p>
                  <p className={`text-xs font-mono ${(index.changePercent || 0) >= 0 ? 'text-accent-coral' : 'text-neon-red'}`}>
                    {(index.changePercent || 0) >= 0 ? '+' : ''}{(index.changePercent || 0).toFixed(2)}%
                  </p>
                </div>
              ))
            ) : (
              // No data fallback
              <div className="text-center">
                <p className="text-xs text-gray-400 font-mono">Market data loading...</p>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="flex-1 flex">
        {/* Left Panel - Search & Watchlist */}
        <div className="w-80 border-r border-retro-light p-4 space-y-6">
          {/* Search */}
          <div>
            <Input
              placeholder="Search stocks (e.g., AAPL, Apple)"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              leftIcon={<MagnifyingGlassIcon className="w-4 h-4" />}
              neon
            />
            
            {isSearching && searchQuery.length >= 2 && (
              <div className="mt-2 p-3 bg-retro-gray border border-retro-light rounded">
                <div className="flex items-center space-x-2">
                  <LoadingSpinner size="sm" />
                  <p className="text-sm text-gray-400">Searching...</p>
                </div>
              </div>
            )}
            
            {searchError && (
              <div className="mt-2 p-3 bg-retro-gray border border-neon-red rounded">
                <p className="text-sm text-neon-red">Search failed. Please try again.</p>
              </div>
            )}
            
            {convertedSearchResults.length > 0 && (
              <div className="mt-2 space-y-1 max-h-60 overflow-y-auto">
                {convertedSearchResults.map((stock) => (
                  <button
                    key={stock.symbol}
                    onClick={() => handleStockSelect(stock)}
                    className="w-full text-left p-3 bg-retro-gray border border-retro-light rounded hover:border-neon-blue transition-colors duration-300"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-mono font-bold text-white">{stock.symbol}</p>
                        <p className="text-xs text-gray-400 truncate">{stock.name}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-mono text-white text-xs">Click to view</p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
            
            {!isSearching && searchQuery.length >= 2 && convertedSearchResults.length === 0 && !searchError && (
              <div className="mt-2 p-3 bg-retro-gray border border-retro-light rounded">
                <p className="text-sm text-gray-400">No results found for "{searchQuery}"</p>
              </div>
            )}
          </div>

          {/* Watchlist */}
          <div>
            <h3 className="text-lg font-retro font-bold text-neon-blue mb-3">
              Watchlist
            </h3>
            <div className="space-y-2">
              {watchlist.map((symbol) => {
                // For now, show basic watchlist items - in a full implementation,
                // you'd fetch current prices for watchlist items
                const stock: Stock = {
                  symbol,
                  name: symbol,
                  price: 0,
                  change: 0,
                  changePercent: 0,
                  volume: 0
                };
                
                return (
                  <div
                    key={symbol}
                    className="flex items-center justify-between p-3 bg-retro-gray border border-retro-light rounded"
                  >
                    <button
                      onClick={() => handleStockSelect(stock)}
                      className="flex-1 text-left"
                    >
                      <p className="font-mono font-bold text-white">{stock.symbol}</p>
                      <p className="text-xs text-gray-400">In watchlist</p>
                    </button>
                    <button
                      onClick={() => toggleWatchlist(symbol)}
                      className="text-neon-yellow hover:text-yellow-300 transition-colors duration-300"
                    >
                      <StarSolidIcon className="w-4 h-4" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Trending */}
          <div>
            <h3 className="text-lg font-retro font-bold text-neon-blue mb-3">
              Trending
            </h3>
            <div className="space-y-2">
              {isLoadingTrending ? (
                // Loading state
                <div className="space-y-2">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="p-2 bg-retro-gray border border-retro-light rounded">
                      <div className="flex items-center justify-between">
                        <div className="w-12 h-4 bg-gray-600 animate-pulse rounded"></div>
                        <div className="w-8 h-3 bg-gray-600 animate-pulse rounded"></div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : trendingError ? (
                // Error state
                <div className="p-2 bg-retro-gray border border-neon-red rounded">
                  <p className="text-sm text-neon-red">Failed to load trending stocks</p>
                </div>
              ) : convertedTrendingStocks.length > 0 ? (
                // Data loaded successfully
                convertedTrendingStocks.map((stock) => (
                  <button
                    key={stock.symbol}
                    onClick={() => handleStockSelect(stock)}
                    className="w-full text-left p-2 bg-retro-gray border border-retro-light rounded hover:border-neon-blue transition-colors duration-300"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-white">{stock.symbol}</span>
                      <div className="flex items-center space-x-1">
                        {stock.change >= 0 ? (
                          <ArrowTrendingUpIcon className="w-3 h-3 text-accent-coral" />
                        ) : (
                          <ArrowTrendingDownIcon className="w-3 h-3 text-neon-red" />
                        )}
                        <span className={`text-xs font-mono ${(stock.change || 0) >= 0 ? 'text-accent-coral' : 'text-neon-red'}`}>
                          {(stock.changePercent || 0) >= 0 ? '+' : ''}{(stock.changePercent || 0).toFixed(1)}%
                        </span>
                      </div>
                    </div>
                  </button>
                ))
              ) : (
                // No data fallback
                <div className="p-2 bg-retro-gray border border-retro-light rounded">
                  <p className="text-sm text-gray-400">No trending data available</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 p-6">
          {selectedStock ? (
            <div className="space-y-6">
              {/* Loading overlay for stock details */}
              {isLoadingStock && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                  <div className="bg-retro-dark border border-neon-blue rounded-lg p-6 text-center">
                    <LoadingSpinner size="lg" />
                    <p className="text-white mt-2">Loading stock details...</p>
                  </div>
                </div>
              )}
              
              {/* Error state for stock details */}
              {stockError && (
                <div className="bg-retro-gray border border-neon-red rounded-lg p-4 mb-4">
                  <div className="flex items-center space-x-2">
                    <ExclamationTriangleIcon className="w-5 h-5 text-neon-red" />
                    <p className="text-neon-red">Failed to load stock details. Please try again.</p>
                  </div>
                </div>
              )}
              {/* Stock Header */}
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div>
                    <h2 className="text-3xl font-retro font-bold text-white">
                      {selectedStock.symbol}
                    </h2>
                    <p className="text-gray-400">{selectedStock.name}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-3xl font-mono font-bold text-white">
                      ${selectedStock.price?.toFixed(2) || '0.00'}
                    </p>
                    <p className={`font-mono ${(selectedStock.change || 0) >= 0 ? 'text-accent-coral' : 'text-neon-red'}`}>
                      {(selectedStock.change || 0) >= 0 ? '+' : ''}${(selectedStock.change || 0).toFixed(2)} ({(selectedStock.changePercent || 0) >= 0 ? '+' : ''}{(selectedStock.changePercent || 0).toFixed(2)}%)
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  <Button
                    variant="outline-primary"
                    onClick={() => toggleWatchlist(selectedStock.symbol)}
                    leftIcon={isInWatchlist(selectedStock.symbol) ?
                      <StarSolidIcon className="w-4 h-4" /> :
                      <StarIcon className="w-4 h-4" />
                    }
                  >
                    {isInWatchlist(selectedStock.symbol) ? 'Remove' : 'Watch'}
                  </Button>
                  <Button
                    variant="primary"
                    leftIcon={<EyeIcon className="w-4 h-4" />}
                    onClick={handleGenerateAnalysis}
                    disabled={isGeneratingAnalysis}
                  >
                    {isGeneratingAnalysis ? 'Generating...' : 'Analyze'}
                  </Button>
                </div>
              </div>

              {/* Stats Cards */}
              <div className="grid grid-cols-4 gap-4">
                <StatCard
                  title="Volume"
                  value={selectedStock.volume !== null && selectedStock.volume !== undefined ?
                    selectedStock.volume === 0 ? '0' : `${(selectedStock.volume / 1000000).toFixed(1)}M` : 'N/A'}
                  neon
                />
                <StatCard
                  title="Market Cap"
                  value={formatMarketCap(selectedStock.marketCap)}
                  neon
                />
                <StatCard
                  title="52W High"
                  value={selectedStock.week52High !== null && selectedStock.week52High !== undefined ?
                    `$${selectedStock.week52High.toFixed(2)}` : 'N/A'}
                  neon
                />
                <StatCard
                  title="52W Low"
                  value={selectedStock.week52Low !== null && selectedStock.week52Low !== undefined ?
                    `$${selectedStock.week52Low.toFixed(2)}` : 'N/A'}
                  neon
                />
              </div>

              {/* Chart Section */}
              <Card variant="neon" padding="md">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-retro font-bold text-neon-blue">
                    Price Chart
                  </h3>
                  <div className="flex space-x-1">
                    {TIMEFRAMES.map((timeframe) => (
                      <button
                        key={timeframe.value}
                        onClick={() => setSelectedTimeframe(timeframe.value)}
                        className={`px-3 py-1 text-xs font-mono rounded transition-colors duration-300 ${
                          selectedTimeframe === timeframe.value
                            ? 'bg-neon-blue text-retro-dark'
                            : 'bg-retro-gray text-gray-400 hover:text-white'
                        }`}
                      >
                        {timeframe.label}
                      </button>
                    ))}
                  </div>
                </div>
                
                {/* Real Chart */}
                <div className="h-64 bg-retro-dark rounded border border-retro-light">
                  {isLoadingChart ? (
                    <div className="h-full flex items-center justify-center">
                      <div className="text-center space-y-2">
                        <LoadingSpinner size="md" />
                        <p className="text-sm text-gray-400">Loading chart data...</p>
                      </div>
                    </div>
                  ) : chartError ? (
                    <div className="h-full flex items-center justify-center">
                      <div className="text-center space-y-2">
                        <ExclamationTriangleIcon className="w-12 h-12 text-neon-red mx-auto" />
                        <p className="text-sm text-gray-400">Failed to load chart data</p>
                        <p className="text-xs text-gray-500">Please try again later</p>
                      </div>
                    </div>
                  ) : chartData.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={chartData} margin={{ top: 24, right: 32, left: 24, bottom: 24 }}>
                        <CartesianGrid
                          strokeDasharray={ChartTheme.grid.strokeDasharray}
                          stroke={ChartTheme.grid.stroke}
                          strokeWidth={ChartTheme.grid.strokeWidth}
                          opacity={ChartTheme.grid.opacity}
                        />
                        <XAxis
                          dataKey="date"
                          stroke={ChartTheme.axis.stroke}
                          fontSize={ChartTheme.axis.fontSize}
                          fontWeight={ChartTheme.axis.fontWeight}
                          tick={{ fill: ChartTheme.axis.tick.fill, fontSize: ChartTheme.axis.tick.fontSize }}
                        />
                        <YAxis
                          stroke={ChartTheme.axis.stroke}
                          fontSize={ChartTheme.axis.fontSize}
                          fontWeight={ChartTheme.axis.fontWeight}
                          tick={{ fill: ChartTheme.axis.tick.fill, fontSize: ChartTheme.axis.tick.fontSize }}
                          domain={['dataMin - 5', 'dataMax + 5']}
                          tickFormatter={(value) => `$${value.toFixed(2)}`}
                        />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: ChartTheme.tooltip.backgroundColor,
                            border: ChartTheme.tooltip.border,
                            borderRadius: ChartTheme.tooltip.borderRadius,
                            color: ChartTheme.tooltip.color,
                            fontSize: ChartTheme.tooltip.fontSize,
                            fontWeight: ChartTheme.tooltip.fontWeight,
                            padding: ChartTheme.tooltip.padding,
                            boxShadow: ChartTheme.tooltip.boxShadow
                          }}
                          formatter={(value: number) => [`$${value.toFixed(2)}`, 'Price']}
                          labelStyle={{ color: TRowePriceColors.chart.textMuted }}
                        />
                        <Line
                          type="monotone"
                          dataKey="price"
                          stroke={TRowePriceColors.primary.blue}
                          strokeWidth={ChartTheme.line.strokeWidth}
                          dot={false}
                          activeDot={{
                            r: ChartTheme.line.activeDot.r,
                            stroke: TRowePriceColors.primary.blue,
                            strokeWidth: ChartTheme.line.activeDot.strokeWidth,
                            fill: ChartTheme.line.activeDot.fill
                          }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="h-full flex items-center justify-center">
                      <div className="text-center space-y-2">
                        <ChartBarIcon className="w-12 h-12 text-neon-blue mx-auto" />
                        <p className="text-sm text-gray-400">No chart data available</p>
                      </div>
                    </div>
                  )}
                </div>
              </Card>

              {/* Analysis Panel */}
              <div className="grid grid-cols-2 gap-6">
                <Card variant="default" padding="md">
                  <h3 className="text-lg font-retro font-bold text-accent-coral mb-3">
                    Key Metrics
                  </h3>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-gray-400">P/E Ratio</span>
                      <span className="text-white font-mono">
                        {selectedStock.peRatio !== null && selectedStock.peRatio !== undefined && selectedStock.peRatio > 0 ?
                          selectedStock.peRatio.toFixed(2) : 'N/A'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">EPS</span>
                      <span className="text-white font-mono">
                        {selectedStock.eps !== null && selectedStock.eps !== undefined ?
                          `$${selectedStock.eps.toFixed(2)}` : 'N/A'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Volume</span>
                      <span className="text-white font-mono">
                        {selectedStock.volume !== null && selectedStock.volume !== undefined ?
                          selectedStock.volume.toLocaleString() : 'N/A'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Market Cap</span>
                      <span className="text-white font-mono">
                        {formatMarketCap(selectedStock.marketCap)}
                      </span>
                    </div>
                  </div>
                </Card>

                <Card variant="default" padding="md">
                  <h3 className="text-lg font-retro font-bold text-accent-coral mb-3">
                    AI Insights
                  </h3>
                  <div className="space-y-3 text-sm text-gray-300">
                    <p>
                      {selectedStock.symbol} is showing {(selectedStock.change || 0) >= 0 ? 'positive' : 'negative'} momentum
                      with {Math.abs(selectedStock.changePercent || 0).toFixed(2)}% movement today.
                    </p>
                    <p>
                      Volume is {(selectedStock.volume || 0) > 50000000 ? 'above' : 'below'} average,
                      indicating {(selectedStock.volume || 0) > 50000000 ? 'high' : 'moderate'} investor interest.
                    </p>
                    <Button
                      variant="outline-primary"
                      size="sm"
                      neon
                      onClick={handleGenerateAnalysis}
                      disabled={isGeneratingAnalysis}
                    >
                      {isGeneratingAnalysis ? 'Generating...' : 'Get Full Analysis'}
                    </Button>
                  </div>
                </Card>
              </div>
            </div>
          ) : (
            /* No Stock Selected */
            <div className="h-full flex items-center justify-center">
              <div className="text-center space-y-6 max-w-md">
                <MagnifyingGlassIcon className="w-20 h-20 text-neon-blue mx-auto opacity-50" />
                <div>
                  <h2 className="text-2xl font-retro font-bold text-white mb-2">
                    Explore the Markets
                  </h2>
                  <p className="text-gray-400">
                    Search for stocks above or select from your watchlist to get started
                  </p>
                </div>
                
                {/* Quick Actions */}
                <div className="space-y-3">
                  <p className="text-sm text-gray-500 font-mono">Popular stocks:</p>
                  <div className="flex flex-wrap gap-2 justify-center">
                    {convertedTrendingStocks.slice(0, 5).map((stock) => (
                      <Button
                        key={stock.symbol}
                        variant="ghost"
                        size="sm"
                        onClick={() => handleStockSelect(stock)}
                        className="text-primary-500 hover:text-primary-600"
                      >
                        {stock.symbol}
                      </Button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Analysis Modal */}
      <Modal
        isOpen={analysisModalOpen}
        onClose={() => setAnalysisModalOpen(false)}
        title={`AI Analysis: ${analysisData?.symbol || ''}`}
        size="xl"
      >
        {analysisData && (
          <div className="space-y-6">
            {/* Stock Summary */}
            <div className="bg-retro-gray border border-retro-light rounded-lg p-4">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-xl font-retro font-bold text-white">{analysisData.symbol}</h3>
                  <p className="text-gray-400">Current Price: ${analysisData.stockData.price?.toFixed(2) || '0.00'}</p>
                </div>
                <div className="text-right">
                  <p className={`font-mono ${(analysisData.stockData.change || 0) >= 0 ? 'text-accent-coral' : 'text-neon-red'}`}>
                    {(analysisData.stockData.change || 0) >= 0 ? '+' : ''}${(analysisData.stockData.change || 0).toFixed(2)}
                    ({(analysisData.stockData.changePercent || 0) >= 0 ? '+' : ''}{(analysisData.stockData.changePercent || 0).toFixed(2)}%)
                  </p>
                </div>
              </div>
            </div>

            {/* Analysis Content */}
            <div className="bg-retro-dark border border-retro-light rounded-lg p-6 max-h-96 overflow-y-auto">
              <MarkdownRenderer content={analysisData.analysis} />
            </div>

            {/* Modal Actions */}
            <div className="flex justify-end space-x-3">
              <Button
                variant="outline-primary"
                onClick={() => setAnalysisModalOpen(false)}
              >
                Close
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );

}