import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

export const quizArenaApi = createApi({
  reducerPath: 'quizArenaApi',
  baseQuery: fetchBaseQuery({
    baseUrl: `${API_BASE_URL}/quiz-arena`,
  }),
  tagTypes: ['Room', 'Game', 'Leaderboard'],
  endpoints: (builder) => ({
    createRoom: builder.mutation<any, any>({
      query: (data) => ({
        url: '/create',
        method: 'POST',
        body: data,
      }),
    }),
    joinRoom: builder.mutation<any, { roomCode: string; password?: string }>({
      query: (data) => ({
        url: `/${data.roomCode}/join`,
        method: 'POST',
        body: { password: data.password },
      }),
    }),
    getRoomStatus: builder.query<any, string>({
      query: (roomCode) => `/${roomCode}`,
    }),
    submitAnswer: builder.mutation<any, { roomCode: string; answer: any }>({
      query: (data) => ({
        url: `/${data.roomCode}/answer`,
        method: 'POST',
        body: { answer: data.answer },
      }),
    }),
    startGame: builder.mutation<any, string>({
      query: (roomCode) => ({
        url: `/${roomCode}/start`,
        method: 'POST',
      }),
    }),
    getCategories: builder.query<any, void>({
      query: () => '/meta/categories',
    }),
    getDifficulties: builder.query<any, void>({
      query: () => '/meta/difficulties',
    }),
  }),
});

export const {
  useCreateRoomMutation,
  useJoinRoomMutation,
  useGetRoomStatusQuery,
  useSubmitAnswerMutation,
  useStartGameMutation,
  useGetCategoriesQuery,
  useGetDifficultiesQuery,
} = quizArenaApi;