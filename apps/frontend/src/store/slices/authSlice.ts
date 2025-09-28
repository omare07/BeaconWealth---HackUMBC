import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { User, AuthTokens, UserStatus, SubscriptionTier } from '@shared/types';

interface AuthUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  avatarUrl?: string;
  emailVerified: boolean;
  lastLogin?: string;
  loginCount: number;
  status: UserStatus;
  subscriptionTier: SubscriptionTier;
  preferences: Record<string, any>;
  createdAt: string;
  updatedAt: string;
  username?: string;
  isAdmin?: boolean;
}

// API response user type (what we actually get from the backend)
interface ApiUser {
  id: string;
  email: string;
  username?: string;
  firstName: string;
  lastName: string;
  avatar?: string;
  role?: string;
  isVerified: boolean;
  subscriptionTier?: string;
  createdAt: string;
  updatedAt?: string;
}

interface AuthState {
  user: AuthUser | null;
  tokens: AuthTokens | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

const initialState: AuthState = {
  user: null,
  tokens: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    loginStart: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    loginSuccess: (state, action: PayloadAction<{ user: ApiUser; tokens: AuthTokens }>) => {
      const apiUser = action.payload.user;
      // Determine if user is admin based on username or email
      const isAdmin = apiUser.username === 'Admin' || apiUser.email === 'admin@beaconwealth.com';
      
      // Transform API user to AuthUser with required fields
      const user: AuthUser = {
        id: apiUser.id,
        email: apiUser.email,
        firstName: apiUser.firstName,
        lastName: apiUser.lastName,
        avatarUrl: apiUser.avatar,
        emailVerified: apiUser.isVerified,
        lastLogin: new Date().toISOString(),
        loginCount: 1, // Default value since API doesn't provide this
        status: UserStatus.ACTIVE, // Default to active
        subscriptionTier: (apiUser.subscriptionTier as SubscriptionTier) || SubscriptionTier.FREE,
        preferences: {}, // Default empty preferences
        createdAt: apiUser.createdAt,
        updatedAt: apiUser.updatedAt || apiUser.createdAt,
        username: apiUser.username,
        isAdmin
      };
      
      state.user = user;
      state.tokens = action.payload.tokens;
      state.isAuthenticated = true;
      state.isLoading = false;
      state.error = null;
    },
    loginFailure: (state, action: PayloadAction<string>) => {
      state.user = null;
      state.tokens = null;
      state.isAuthenticated = false;
      state.isLoading = false;
      state.error = action.payload;
    },
    logout: (state) => {
      state.user = null;
      state.tokens = null;
      state.isAuthenticated = false;
      state.isLoading = false;
      state.error = null;
    },
    updateUser: (state, action: PayloadAction<Partial<AuthUser>>) => {
      if (state.user) {
        state.user = { ...state.user, ...action.payload };
      }
    },
    setUserType: (state, action: PayloadAction<'demo' | 'admin' | 'regular'>) => {
      if (state.user) {
        state.user.isAdmin = action.payload === 'admin';
      }
    },
    clearError: (state) => {
      state.error = null;
    },
  },
});

export const {
  loginStart,
  loginSuccess,
  loginFailure,
  logout,
  updateUser,
  setUserType,
  clearError,
} = authSlice.actions;

export default authSlice.reducer;