import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface Toast {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message?: string;
  duration?: number;
  action?: {
    label: string;
    onClick: () => void;
  };
  createdAt: Date;
}

export interface Modal {
  id: string;
  type: 'confirm' | 'alert' | 'custom';
  title: string;
  content?: string;
  component?: string;
  props?: any;
  onConfirm?: () => void;
  onCancel?: () => void;
  confirmText?: string;
  cancelText?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
  closable?: boolean;
}

interface UIState {
  // Theme and appearance
  theme: 'dark' | 'light' | 'auto';
  retroMode: boolean;
  reducedMotion: boolean;
  highContrast: boolean;
  
  // Layout
  sidebarCollapsed: boolean;
  sidebarWidth: number;
  rightRailOpen: boolean;
  rightRailWidth: number;
  
  // Loading states
  globalLoading: boolean;
  loadingMessage: string;
  
  // Notifications
  toasts: Toast[];
  maxToasts: number;
  
  // Modals
  modals: Modal[];
  
  // Offline state
  isOffline: boolean;
  lastOnline: Date | null;
  offlineQueueCount: number;
  
  // Demo mode
  demoMode: boolean;
  demoStep: number;
  showDemoTour: boolean;
  
  // Navigation
  breadcrumbs: {
    label: string;
    path: string;
    icon?: string;
  }[];
  
  // Search
  globalSearchOpen: boolean;
  globalSearchQuery: string;
  globalSearchResults: {
    type: 'page' | 'stock' | 'feature' | 'help';
    title: string;
    description: string;
    path: string;
    icon?: string;
  }[];
  
  // Keyboard shortcuts
  shortcutsEnabled: boolean;
  shortcutsVisible: boolean;
  
  // Performance
  performanceMode: 'high' | 'balanced' | 'low';
  animationsEnabled: boolean;
  
  // Accessibility
  screenReaderMode: boolean;
  keyboardNavigation: boolean;
  focusVisible: boolean;
  
  // User preferences
  preferences: {
    language: 'en' | 'es' | 'fr' | 'de' | 'zh';
    timezone: string;
    dateFormat: 'MM/DD/YYYY' | 'DD/MM/YYYY' | 'YYYY-MM-DD';
    timeFormat: '12h' | '24h';
    currency: 'USD' | 'EUR' | 'GBP' | 'CAD' | 'JPY';
    numberFormat: 'US' | 'EU' | 'UK';
    soundEnabled: boolean;
    notificationsEnabled: boolean;
    autoSave: boolean;
    autoSaveInterval: number; // in seconds
  };
  
  // Window state
  windowFocused: boolean;
  windowSize: {
    width: number;
    height: number;
  };
  isMobile: boolean;
  isTablet: boolean;
  isDesktop: boolean;
  
  // Error handling
  errors: {
    id: string;
    message: string;
    stack?: string;
    timestamp: Date;
    dismissed: boolean;
  }[];
  
  // Feature flags
  features: {
    [key: string]: boolean;
  };
}

const initialState: UIState = {
  theme: 'dark',
  retroMode: true,
  reducedMotion: false,
  highContrast: false,
  
  sidebarCollapsed: false,
  sidebarWidth: 280,
  rightRailOpen: false,
  rightRailWidth: 320,
  
  globalLoading: false,
  loadingMessage: '',
  
  toasts: [],
  maxToasts: 5,
  
  modals: [],
  
  isOffline: false,
  lastOnline: null,
  offlineQueueCount: 0,
  
  demoMode: false,
  demoStep: 0,
  showDemoTour: false,
  
  breadcrumbs: [],
  
  globalSearchOpen: false,
  globalSearchQuery: '',
  globalSearchResults: [],
  
  shortcutsEnabled: true,
  shortcutsVisible: false,
  
  performanceMode: 'balanced',
  animationsEnabled: true,
  
  screenReaderMode: false,
  keyboardNavigation: false,
  focusVisible: true,
  
  preferences: {
    language: 'en',
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    dateFormat: 'MM/DD/YYYY',
    timeFormat: '12h',
    currency: 'USD',
    numberFormat: 'US',
    soundEnabled: true,
    notificationsEnabled: true,
    autoSave: true,
    autoSaveInterval: 30,
  },
  
  windowFocused: true,
  windowSize: {
    width: 1920,
    height: 1080,
  },
  isMobile: false,
  isTablet: false,
  isDesktop: true,
  
  errors: [],
  
  features: {
    portfolioLab: true,
    quizArena: true,
    advancedCharts: true,
    realTimeData: true,
    socialFeatures: true,
    aiTutor: true,
  },
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    // Theme and appearance
    setTheme: (state, action: PayloadAction<UIState['theme']>) => {
      state.theme = action.payload;
    },
    
    toggleRetroMode: (state) => {
      state.retroMode = !state.retroMode;
    },
    
    setRetroMode: (state, action: PayloadAction<boolean>) => {
      state.retroMode = action.payload;
    },
    
    setReducedMotion: (state, action: PayloadAction<boolean>) => {
      state.reducedMotion = action.payload;
      state.animationsEnabled = !action.payload;
    },
    
    setHighContrast: (state, action: PayloadAction<boolean>) => {
      state.highContrast = action.payload;
    },
    
    // Layout
    toggleSidebar: (state) => {
      state.sidebarCollapsed = !state.sidebarCollapsed;
    },
    
    setSidebarCollapsed: (state, action: PayloadAction<boolean>) => {
      state.sidebarCollapsed = action.payload;
    },
    
    setSidebarWidth: (state, action: PayloadAction<number>) => {
      state.sidebarWidth = Math.max(200, Math.min(400, action.payload));
    },
    
    toggleRightRail: (state) => {
      state.rightRailOpen = !state.rightRailOpen;
    },
    
    setRightRailOpen: (state, action: PayloadAction<boolean>) => {
      state.rightRailOpen = action.payload;
    },
    
    setRightRailWidth: (state, action: PayloadAction<number>) => {
      state.rightRailWidth = Math.max(250, Math.min(500, action.payload));
    },
    
    // Loading states
    setGlobalLoading: (state, action: PayloadAction<boolean>) => {
      state.globalLoading = action.payload;
      if (!action.payload) {
        state.loadingMessage = '';
      }
    },
    
    setLoadingMessage: (state, action: PayloadAction<string>) => {
      state.loadingMessage = action.payload;
      state.globalLoading = true;
    },
    
    // Toast notifications
    addToast: (state, action: PayloadAction<Omit<Toast, 'id' | 'createdAt'>>) => {
      const toast: Toast = {
        ...action.payload,
        id: Date.now().toString(),
        createdAt: new Date(),
      };
      
      state.toasts.unshift(toast);
      
      // Remove excess toasts
      if (state.toasts.length > state.maxToasts) {
        state.toasts = state.toasts.slice(0, state.maxToasts);
      }
    },
    
    removeToast: (state, action: PayloadAction<string>) => {
      state.toasts = state.toasts.filter(toast => toast.id !== action.payload);
    },
    
    clearToasts: (state) => {
      state.toasts = [];
    },
    
    setMaxToasts: (state, action: PayloadAction<number>) => {
      state.maxToasts = Math.max(1, Math.min(10, action.payload));
    },
    
    // Modals
    openModal: (state, action: PayloadAction<Omit<Modal, 'id'>>) => {
      const modal: Modal = {
        ...action.payload,
        id: Date.now().toString(),
      };
      state.modals.push(modal);
    },
    
    closeModal: (state, action: PayloadAction<string>) => {
      state.modals = state.modals.filter(modal => modal.id !== action.payload);
    },
    
    closeTopModal: (state) => {
      if (state.modals.length > 0) {
        state.modals.pop();
      }
    },
    
    clearModals: (state) => {
      state.modals = [];
    },
    
    // Offline state
    setOffline: (state, action: PayloadAction<boolean>) => {
      state.isOffline = action.payload;
      if (!action.payload) {
        state.lastOnline = new Date();
      }
    },
    
    setOfflineQueueCount: (state, action: PayloadAction<number>) => {
      state.offlineQueueCount = action.payload;
    },
    
    incrementOfflineQueue: (state) => {
      state.offlineQueueCount += 1;
    },
    
    decrementOfflineQueue: (state) => {
      state.offlineQueueCount = Math.max(0, state.offlineQueueCount - 1);
    },
    
    // Demo mode
    setDemoMode: (state, action: PayloadAction<boolean>) => {
      state.demoMode = action.payload;
      if (action.payload) {
        state.demoStep = 0;
      }
    },
    
    setDemoStep: (state, action: PayloadAction<number>) => {
      state.demoStep = action.payload;
    },
    
    nextDemoStep: (state) => {
      state.demoStep += 1;
    },
    
    previousDemoStep: (state) => {
      state.demoStep = Math.max(0, state.demoStep - 1);
    },
    
    setShowDemoTour: (state, action: PayloadAction<boolean>) => {
      state.showDemoTour = action.payload;
    },
    
    // Navigation
    setBreadcrumbs: (state, action: PayloadAction<UIState['breadcrumbs']>) => {
      state.breadcrumbs = action.payload;
    },
    
    addBreadcrumb: (state, action: PayloadAction<UIState['breadcrumbs'][0]>) => {
      state.breadcrumbs.push(action.payload);
    },
    
    removeBreadcrumb: (state, action: PayloadAction<number>) => {
      state.breadcrumbs.splice(action.payload, 1);
    },
    
    clearBreadcrumbs: (state) => {
      state.breadcrumbs = [];
    },
    
    // Global search
    setGlobalSearchOpen: (state, action: PayloadAction<boolean>) => {
      state.globalSearchOpen = action.payload;
      if (!action.payload) {
        state.globalSearchQuery = '';
        state.globalSearchResults = [];
      }
    },
    
    setGlobalSearchQuery: (state, action: PayloadAction<string>) => {
      state.globalSearchQuery = action.payload;
    },
    
    setGlobalSearchResults: (state, action: PayloadAction<UIState['globalSearchResults']>) => {
      state.globalSearchResults = action.payload;
    },
    
    // Keyboard shortcuts
    setShortcutsEnabled: (state, action: PayloadAction<boolean>) => {
      state.shortcutsEnabled = action.payload;
    },
    
    toggleShortcutsVisible: (state) => {
      state.shortcutsVisible = !state.shortcutsVisible;
    },
    
    setShortcutsVisible: (state, action: PayloadAction<boolean>) => {
      state.shortcutsVisible = action.payload;
    },
    
    // Performance
    setPerformanceMode: (state, action: PayloadAction<UIState['performanceMode']>) => {
      state.performanceMode = action.payload;
      
      // Adjust settings based on performance mode
      switch (action.payload) {
        case 'low':
          state.animationsEnabled = false;
          state.retroMode = false;
          break;
        case 'balanced':
          state.animationsEnabled = true;
          break;
        case 'high':
          state.animationsEnabled = true;
          state.retroMode = true;
          break;
      }
    },
    
    setAnimationsEnabled: (state, action: PayloadAction<boolean>) => {
      state.animationsEnabled = action.payload;
    },
    
    // Accessibility
    setScreenReaderMode: (state, action: PayloadAction<boolean>) => {
      state.screenReaderMode = action.payload;
    },
    
    setKeyboardNavigation: (state, action: PayloadAction<boolean>) => {
      state.keyboardNavigation = action.payload;
    },
    
    setFocusVisible: (state, action: PayloadAction<boolean>) => {
      state.focusVisible = action.payload;
    },
    
    // User preferences
    updatePreferences: (state, action: PayloadAction<Partial<UIState['preferences']>>) => {
      state.preferences = { ...state.preferences, ...action.payload };
    },
    
    // Window state
    setWindowFocused: (state, action: PayloadAction<boolean>) => {
      state.windowFocused = action.payload;
    },
    
    setWindowSize: (state, action: PayloadAction<{ width: number; height: number }>) => {
      state.windowSize = action.payload;
      
      // Update device type based on window size
      state.isMobile = action.payload.width < 768;
      state.isTablet = action.payload.width >= 768 && action.payload.width < 1024;
      state.isDesktop = action.payload.width >= 1024;
      
      // Auto-collapse sidebar on mobile
      if (state.isMobile) {
        state.sidebarCollapsed = true;
        state.rightRailOpen = false;
      }
    },
    
    // Error handling
    addError: (state, action: PayloadAction<{ message: string; stack?: string }>) => {
      const error = {
        id: Date.now().toString(),
        message: action.payload.message,
        stack: action.payload.stack,
        timestamp: new Date(),
        dismissed: false,
      };
      
      state.errors.unshift(error);
      
      // Keep only last 20 errors
      if (state.errors.length > 20) {
        state.errors = state.errors.slice(0, 20);
      }
    },
    
    dismissError: (state, action: PayloadAction<string>) => {
      const error = state.errors.find(e => e.id === action.payload);
      if (error) {
        error.dismissed = true;
      }
    },
    
    clearErrors: (state) => {
      state.errors = [];
    },
    
    // Feature flags
    setFeature: (state, action: PayloadAction<{ key: string; enabled: boolean }>) => {
      state.features[action.payload.key] = action.payload.enabled;
    },
    
    setFeatures: (state, action: PayloadAction<{ [key: string]: boolean }>) => {
      state.features = { ...state.features, ...action.payload };
    },
    
    // Quick actions
    showSuccessToast: (state, action: PayloadAction<string>) => {
      const toast: Toast = {
        id: Date.now().toString(),
        type: 'success',
        title: action.payload,
        duration: 4000,
        createdAt: new Date(),
      };
      state.toasts.unshift(toast);
      
      if (state.toasts.length > state.maxToasts) {
        state.toasts = state.toasts.slice(0, state.maxToasts);
      }
    },
    
    showErrorToast: (state, action: PayloadAction<string>) => {
      const toast: Toast = {
        id: Date.now().toString(),
        type: 'error',
        title: action.payload,
        duration: 6000,
        createdAt: new Date(),
      };
      state.toasts.unshift(toast);
      
      if (state.toasts.length > state.maxToasts) {
        state.toasts = state.toasts.slice(0, state.maxToasts);
      }
    },
    
    showWarningToast: (state, action: PayloadAction<string>) => {
      const toast: Toast = {
        id: Date.now().toString(),
        type: 'warning',
        title: action.payload,
        duration: 5000,
        createdAt: new Date(),
      };
      state.toasts.unshift(toast);
      
      if (state.toasts.length > state.maxToasts) {
        state.toasts = state.toasts.slice(0, state.maxToasts);
      }
    },
    
    showInfoToast: (state, action: PayloadAction<string>) => {
      const toast: Toast = {
        id: Date.now().toString(),
        type: 'info',
        title: action.payload,
        duration: 4000,
        createdAt: new Date(),
      };
      state.toasts.unshift(toast);
      
      if (state.toasts.length > state.maxToasts) {
        state.toasts = state.toasts.slice(0, state.maxToasts);
      }
    },
    
    // Bulk operations
    resetUIState: () => initialState,
    
    // Initialize from localStorage
    initializeFromStorage: (state, action: PayloadAction<Partial<UIState>>) => {
      // Merge stored preferences with current state
      Object.assign(state, action.payload);
    },
  },
});

export const {
  setTheme,
  toggleRetroMode,
  setRetroMode,
  setReducedMotion,
  setHighContrast,
  toggleSidebar,
  setSidebarCollapsed,
  setSidebarWidth,
  toggleRightRail,
  setRightRailOpen,
  setRightRailWidth,
  setGlobalLoading,
  setLoadingMessage,
  addToast,
  removeToast,
  clearToasts,
  setMaxToasts,
  openModal,
  closeModal,
  closeTopModal,
  clearModals,
  setOffline,
  setOfflineQueueCount,
  incrementOfflineQueue,
  decrementOfflineQueue,
  setDemoMode,
  setDemoStep,
  nextDemoStep,
  previousDemoStep,
  setShowDemoTour,
  setBreadcrumbs,
  addBreadcrumb,
  removeBreadcrumb,
  clearBreadcrumbs,
  setGlobalSearchOpen,
  setGlobalSearchQuery,
  setGlobalSearchResults,
  setShortcutsEnabled,
  toggleShortcutsVisible,
  setShortcutsVisible,
  setPerformanceMode,
  setAnimationsEnabled,
  setScreenReaderMode,
  setKeyboardNavigation,
  setFocusVisible,
  updatePreferences,
  setWindowFocused,
  setWindowSize,
  addError,
  dismissError,
  clearErrors,
  setFeature,
  setFeatures,
  showSuccessToast,
  showErrorToast,
  showWarningToast,
  showInfoToast,
  resetUIState,
  initializeFromStorage,
} = uiSlice.actions;

export default uiSlice.reducer;