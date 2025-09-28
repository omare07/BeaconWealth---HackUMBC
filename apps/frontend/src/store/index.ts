import { configureStore } from '@reduxjs/toolkit';
import { setupListeners } from '@reduxjs/toolkit/query';

// Import slices
import authSlice from './slices/authSlice';
import uiSlice from './slices/uiSlice';
import simulatorSlice from './slices/simulatorSlice';
import quizArenaSlice from './slices/quizArenaSlice';
import tutorSlice from './slices/tutorSlice';
import explorerSlice from './slices/explorerSlice';
import portfolioLabSlice from './slices/portfolioLabSlice';

// Import API slices
import { simulatorApi } from './api/simulatorApi';
import { quizArenaApi } from './api/quizArenaApi';
import { tutorApi } from './api/tutorApi';
import { explorerApi } from './api/explorerApi';
import { portfolioLabApi } from './api/portfolioLabApi';

export const store = configureStore({
  reducer: {
    // Regular slices
    auth: authSlice,
    ui: uiSlice,
    simulator: simulatorSlice,
    quizArena: quizArenaSlice,
    tutor: tutorSlice,
    explorer: explorerSlice,
    portfolioLab: portfolioLabSlice,
    
    // API slices
    [simulatorApi.reducerPath]: simulatorApi.reducer,
    [quizArenaApi.reducerPath]: quizArenaApi.reducer,
    [tutorApi.reducerPath]: tutorApi.reducer,
    [explorerApi.reducerPath]: explorerApi.reducer,
    [portfolioLabApi.reducerPath]: portfolioLabApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false, // Disable for demo mode functionality
    })
    .concat(simulatorApi.middleware)
    .concat(quizArenaApi.middleware)
    .concat(tutorApi.middleware)
    .concat(explorerApi.middleware)
    .concat(portfolioLabApi.middleware),
  devTools: process.env.NODE_ENV !== 'production',
});

setupListeners(store.dispatch);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export { useAppDispatch, useAppSelector } from './hooks';