import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

export const tutorApi = createApi({
  reducerPath: 'tutorApi',
  baseQuery: fetchBaseQuery({
    baseUrl: `${API_BASE_URL}/demo/tutor`, // Use demo endpoints for now
  }),
  tagTypes: ['Chat', 'Message'],
  endpoints: (builder) => ({
    sendMessage: builder.mutation<any, any>({
      query: (data) => ({
        url: '/chat',
        method: 'POST',
        body: data,
      }),
      transformResponse: (response: { success: boolean; data: any }) => {
        return response.data;
      },
    }),
    getConversations: builder.query<any, void>({
      query: () => '/conversations',
    }),
    getConversation: builder.query<any, string>({
      query: (id) => `/conversations/${id}`,
    }),
    deleteConversation: builder.mutation<void, string>({
      query: (id) => ({
        url: `/conversations/${id}`,
        method: 'DELETE',
      }),
    }),
    clearConversation: builder.mutation<void, string>({
      query: (id) => ({
        url: `/conversations/${id}/clear`,
        method: 'POST',
      }),
    }),
    getSuggestions: builder.query<any, void>({
      query: () => '/suggestions',
      transformResponse: (response: { success: boolean; data: any }) => {
        return response.data;
      },
    }),
    getTopics: builder.query<any, void>({
      query: () => '/topics',
    }),
    submitFeedback: builder.mutation<any, any>({
      query: (data) => ({
        url: '/feedback',
        method: 'POST',
        body: data,
      }),
    }),
  }),
});

export const {
  useSendMessageMutation,
  useGetConversationsQuery,
  useGetConversationQuery,
  useDeleteConversationMutation,
  useClearConversationMutation,
  useGetSuggestionsQuery,
  useGetTopicsQuery,
  useSubmitFeedbackMutation,
} = tutorApi;