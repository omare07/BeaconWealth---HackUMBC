// User Status and Subscription Types
export enum UserStatus {
  ACTIVE = 'ACTIVE',
  SUSPENDED = 'SUSPENDED',
  DELETED = 'DELETED',
}

export enum SubscriptionTier {
  FREE = 'FREE',
  PREMIUM = 'PREMIUM',
  ENTERPRISE = 'ENTERPRISE',
}

// Base User Interface
export interface User {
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
}

// User Authentication Types
export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface AuthUser extends User {
  tokens: AuthTokens;
}

// User Session Types
export interface UserSession {
  id: string;
  userId: string;
  deviceInfo?: Record<string, any>;
  ipAddress?: string;
  userAgent?: string;
  expiresAt: string;
  createdAt: string;
}

// User Preferences Types
export interface UserPreferences {
  theme: 'light' | 'dark' | 'retro';
  notifications: {
    email: boolean;
    push: boolean;
    quiz: boolean;
    portfolio: boolean;
  };
  privacy: {
    profilePublic: boolean;
    showStats: boolean;
  };
  trading: {
    riskTolerance: 'conservative' | 'moderate' | 'aggressive';
    investmentGoals: string[];
  };
}

// Password Reset Types
export interface PasswordResetRequest {
  email: string;
}

export interface PasswordResetConfirm {
  token: string;
  newPassword: string;
}

// Email Verification Types
export interface EmailVerificationRequest {
  token: string;
}

// User Profile Update Types
export interface UserProfileUpdate {
  firstName?: string;
  lastName?: string;
  avatarUrl?: string;
  preferences?: Partial<UserPreferences>;
}