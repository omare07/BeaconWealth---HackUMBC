import { createApi, fetchBaseQuery, BaseQueryFn, FetchArgs, FetchBaseQueryError } from '@reduxjs/toolkit/query/react';

// Custom error handling
const baseQuery = fetchBaseQuery({
  baseUrl: import.meta.env.VITE_API_URL || 'http://localhost:8080/api',
  prepareHeaders: (headers, { getState }) => {
    // Add auth token if available
    const token = (getState() as any).auth?.token;
    if (token) {
      headers.set('authorization', `Bearer ${token}`);
    }
    headers.set('content-type', 'application/json');
    return headers;
  },
});

const baseQueryWithErrorHandling: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  const result = await baseQuery(args, api, extraOptions);
  
  if (result.error) {
    // Handle different types of errors
    if (result.error.status === 401) {
      // Unauthorized - redirect to login or refresh token
      console.error('Unauthorized access - redirecting to login');
    } else if (result.error.status === 403) {
      // Forbidden
      console.error('Access forbidden');
    } else if (result.error.status === 404) {
      // Not found
      console.error('Resource not found');
    } else if (result.error.status === 429) {
      // Rate limited
      console.error('Rate limit exceeded');
    } else if (result.error.status === 'FETCH_ERROR') {
      // Network error
      console.error('Network error - check connection');
    } else if (result.error.status === 'TIMEOUT_ERROR') {
      // Timeout
      console.error('Request timeout');
    } else {
      // Other errors
      console.error('API Error:', result.error);
    }
  }
  
  return result;
};

// Base API configuration
export const baseApi = createApi({
  reducerPath: 'baseApi',
  baseQuery: baseQueryWithErrorHandling,
  tagTypes: ['Auth', 'User', 'Simulator', 'QuizArena', 'Tutor', 'Explorer', 'PortfolioLab'],
  endpoints: () => ({}),
});

// Error handling utilities
export const handleApiError = (error: any) => {
  if (error?.status) {
    switch (error.status) {
      case 400:
        return 'Bad request. Please check your input.';
      case 401:
        return 'You are not authorized. Please log in.';
      case 403:
        return 'Access forbidden. You do not have permission.';
      case 404:
        return 'Resource not found.';
      case 429:
        return 'Too many requests. Please try again later.';
      case 500:
        return 'Internal server error. Please try again later.';
      case 'FETCH_ERROR':
        return 'Network error. Please check your connection.';
      case 'TIMEOUT_ERROR':
        return 'Request timeout. Please try again.';
      default:
        return error?.data?.message || 'An unexpected error occurred.';
    }
  }
  return 'An unexpected error occurred.';
};

// Retry configuration
export const retryCondition = (error: any) => {
  // Retry on network errors and 5xx server errors
  return error?.status === 'FETCH_ERROR' || 
         error?.status === 'TIMEOUT_ERROR' || 
         (error?.status >= 500 && error?.status < 600);
};