import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

export const portfolioLabApi = createApi({
  reducerPath: 'portfolioLabApi',
  baseQuery: fetchBaseQuery({
    baseUrl: `${API_BASE_URL}/portfolio-lab`,
  }),
  tagTypes: ['Project', 'Template'],
  endpoints: (builder) => ({
    executeCode: builder.mutation<any, any>({
      query: (data) => ({
        url: '/execute',
        method: 'POST',
        body: data,
      }),
    }),
    validateCode: builder.mutation<any, any>({
      query: (data) => ({
        url: '/validate',
        method: 'POST',
        body: data,
      }),
    }),
    getTemplates: builder.query<any, void>({
      query: () => '/templates',
    }),
    getTemplateCategories: builder.query<any, void>({
      query: () => '/templates/categories',
    }),
    getTemplate: builder.query<any, string>({
      query: (id) => `/templates/${id}`,
    }),
    getSandboxHealth: builder.query<any, void>({
      query: () => '/sandbox/health',
    }),
    getSandboxMetrics: builder.query<any, void>({
      query: () => '/sandbox/metrics',
    }),
    getActiveExecutions: builder.query<any, void>({
      query: () => '/sandbox/executions',
    }),
    cancelExecution: builder.mutation<any, string>({
      query: (id) => ({
        url: `/sandbox/executions/${id}`,
        method: 'DELETE',
      }),
    }),
  }),
});

export const {
  useExecuteCodeMutation,
  useValidateCodeMutation,
  useGetTemplatesQuery,
  useGetTemplateCategoriesQuery,
  useGetTemplateQuery,
  useGetSandboxHealthQuery,
  useGetSandboxMetricsQuery,
  useGetActiveExecutionsQuery,
  useCancelExecutionMutation,
} = portfolioLabApi;