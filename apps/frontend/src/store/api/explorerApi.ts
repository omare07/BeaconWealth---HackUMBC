import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

export const explorerApi = createApi({
  reducerPath: 'explorerApi',
  baseQuery: fetchBaseQuery({
    baseUrl: `${API_BASE_URL}/explorer`,
  }),
  tagTypes: ['Stock', 'Watchlist', 'MarketData'],
  endpoints: (builder) => ({
    searchStocks: builder.query<any, string>({
      query: (query) => `/search?q=${query}`,
    }),
    getStockDetails: builder.query<any, string>({
      query: (symbol) => `/stocks/${symbol}`,
    }),
    getStockChart: builder.query<any, { symbol: string; timeframe?: string }>({
      query: ({ symbol, timeframe }) => `/stocks/${symbol}/chart${timeframe ? `?timeframe=${timeframe}` : ''}`,
    }),
    getStockNews: builder.query<any, string>({
      query: (symbol) => `/stocks/${symbol}/news`,
    }),
    getMarketOverview: builder.query<any, void>({
      query: () => '/market/overview',
    }),
    getSectorPerformance: builder.query<any, void>({
      query: () => '/market/sectors',
    }),
    getTrendingStocks: builder.query<any, void>({
      query: () => '/market/trending',
    }),
    getWatchlists: builder.query<any, void>({
      query: () => '/watchlists',
    }),
    getWatchlist: builder.query<any, string>({
      query: (id) => `/watchlists/${id}`,
    }),
    createWatchlist: builder.mutation<any, any>({
      query: (data) => ({
        url: '/watchlists',
        method: 'POST',
        body: data,
      }),
    }),
    addToWatchlist: builder.mutation<any, { id: string; symbol: string }>({
      query: ({ id, symbol }) => ({
        url: `/watchlists/${id}/stocks`,
        method: 'POST',
        body: { symbol },
      }),
    }),
    removeFromWatchlist: builder.mutation<any, { id: string; symbol: string }>({
      query: ({ id, symbol }) => ({
        url: `/watchlists/${id}/stocks/${symbol}`,
        method: 'DELETE',
      }),
    }),
    generateStockAnalysis: builder.mutation<any, { symbol: string }>({
      query: ({ symbol }) => ({
        url: '/analyze',
        method: 'POST',
        body: { symbol },
      }),
    }),
  }),
});

export const {
  useSearchStocksQuery,
  useGetStockDetailsQuery,
  useGetStockChartQuery,
  useGetStockNewsQuery,
  useGetMarketOverviewQuery,
  useGetSectorPerformanceQuery,
  useGetTrendingStocksQuery,
  useGetWatchlistsQuery,
  useGetWatchlistQuery,
  useCreateWatchlistMutation,
  useAddToWatchlistMutation,
  useRemoveFromWatchlistMutation,
  useGenerateStockAnalysisMutation,
} = explorerApi;