import bcrypt from 'bcrypt';
import { randomBytes } from 'crypto';
import { supabase, dbHelpers } from '../../../shared/services/database';
import { generateTokens, verifyToken } from '../../../shared/middleware/auth';
import { AppError, ErrorCode } from '../../../shared/middleware/errorHandler';
import { TokenPair } from '../../../shared/types/api';
import { logger } from '../../../shared/utils/logger';

export interface RegisterDto {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
}

export interface LoginDto {
  email?: string;
  username?: string;
  password: string;
}

export interface ChangePasswordDto {
  currentPassword: string;
  newPassword: string;
}

export interface UserResponse {
  id: string;
  email: string;
  username?: string;
  firstName: string;
  lastName: string;
  avatarUrl?: string;
  emailVerified: boolean;
  subscriptionTier: string;
  createdAt: Date;
}

export interface AuthResponse {
  user: UserResponse;
  tokens: TokenPair;
}

export class AuthService {
  private readonly saltRounds = 12;

  async register(userData: RegisterDto): Promise<AuthResponse> {
    try {
      // Check if user already exists
      const existingUser = await dbHelpers.getUserByEmail(userData.email.toLowerCase());

      if (existingUser) {
        throw new AppError(ErrorCode.RESOURCE_ALREADY_EXISTS, 'User with this email already exists', 409);
      }

      // Hash password
      const passwordHash = await bcrypt.hash(userData.password, this.saltRounds);

      // Generate email verification token
      const emailVerificationToken = randomBytes(32).toString('hex');

      // Create user
      const user = await dbHelpers.createUser({
        email: userData.email.toLowerCase(),
        password_hash: passwordHash,
        first_name: userData.firstName,
        last_name: userData.lastName,
        email_verification_token: emailVerificationToken,
        email_verified: false,
        subscription_tier: 'FREE',
        status: 'ACTIVE',
        preferences: {},
        login_count: 0
      });

      // Generate tokens
      const tokens = generateTokens({
        id: user.id,
        email: user.email,
        permissions: ['user:read', 'user:write']
      });

      // Create session
      await dbHelpers.createSession({
        user_id: user.id,
        refresh_token: tokens.refreshToken,
        expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days
      });

      logger.info('User registered successfully', { userId: user.id, email: user.email });

      return {
        user: this.formatUserResponse(user),
        tokens
      };
    } catch (error) {
      logger.error('Registration failed', { error, email: userData.email });
      throw error;
    }
  }

  async login(credentials: LoginDto): Promise<AuthResponse> {
    try {
      // Handle admin user login
      if (credentials.username === 'Admin' && credentials.password === 'admin123') {
        return await this.handleAdminLogin();
      }

      let user;
      
      // Find user by email or username
      if (credentials.email) {
        user = await dbHelpers.getUserByEmail(credentials.email.toLowerCase());
      } else if (credentials.username) {
        // Search by email or first name
        const { data: users, error } = await supabase
          .from('users')
          .select('*')
          .or(`email.eq.${credentials.username.toLowerCase()},first_name.eq.${credentials.username}`)
          .limit(1);
        
        if (error) throw error;
        user = users?.[0];
      }

      if (!user) {
        throw new AppError(ErrorCode.INVALID_CREDENTIALS, 'Invalid credentials', 401);
      }

      // Check password
      const isPasswordValid = await bcrypt.compare(credentials.password, user.password_hash);
      if (!isPasswordValid) {
        throw new AppError(ErrorCode.INVALID_CREDENTIALS, 'Invalid credentials', 401);
      }

      // Check if user is active
      if (user.status !== 'ACTIVE') {
        throw new AppError(ErrorCode.OPERATION_NOT_ALLOWED, 'Account is suspended or deleted', 403);
      }

      // Generate tokens
      const tokens = generateTokens({
        id: user.id,
        email: user.email,
        permissions: ['user:read', 'user:write']
      });

      // Create session
      await dbHelpers.createSession({
        user_id: user.id,
        refresh_token: tokens.refreshToken,
        expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days
      });

      // Update login stats
      await dbHelpers.updateUser(user.id, {
        last_login: new Date().toISOString(),
        login_count: (user.login_count || 0) + 1
      });

      logger.info('User logged in successfully', { userId: user.id, email: user.email });

      return {
        user: this.formatUserResponse(user),
        tokens
      };
    } catch (error) {
      logger.error('Login failed', { error, identifier: credentials.email || credentials.username });
      throw error;
    }
  }

  private async handleAdminLogin(): Promise<AuthResponse> {
    // Create or get admin user
    let adminUser = await dbHelpers.getUserByEmail('admin@beaconwealth.com');

    if (!adminUser) {
      // Create admin user
      const passwordHash = await bcrypt.hash('admin123', this.saltRounds);
      adminUser = await dbHelpers.createUser({
        email: 'admin@beaconwealth.com',
        password_hash: passwordHash,
        first_name: 'Admin',
        last_name: 'User',
        email_verified: true,
        subscription_tier: 'PREMIUM',
        status: 'ACTIVE',
        preferences: {},
        login_count: 0
      });
    }

    // Generate tokens with admin permissions
    const tokens = generateTokens({
      id: adminUser.id,
      email: adminUser.email,
      permissions: ['admin:read', 'admin:write', 'user:read', 'user:write']
    });

    // Create session
    await dbHelpers.createSession({
      user_id: adminUser.id,
      refresh_token: tokens.refreshToken,
      expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days
    });

    // Update login stats
    await dbHelpers.updateUser(adminUser.id, {
      last_login: new Date().toISOString(),
      login_count: (adminUser.login_count || 0) + 1
    });

    logger.info('Admin logged in successfully', { userId: adminUser.id });

    return {
      user: this.formatUserResponse(adminUser),
      tokens
    };
  }

  async logout(userId: string, refreshToken: string): Promise<void> {
    try {
      // Delete the session
      const { error } = await supabase
        .from('user_sessions')
        .delete()
        .eq('user_id', userId)
        .eq('refresh_token', refreshToken);

      if (error) throw error;

      logger.info('User logged out successfully', { userId });
    } catch (error) {
      logger.error('Logout failed', { error, userId });
      throw error;
    }
  }

  async refreshToken(refreshToken: string): Promise<TokenPair> {
    try {
      // Verify refresh token
      const payload = verifyToken(refreshToken, true);

      // Check if session exists
      const session = await dbHelpers.getSessionByToken(refreshToken);

      if (!session || new Date(session.expires_at) <= new Date()) {
        throw new AppError(ErrorCode.INVALID_CREDENTIALS, 'Invalid refresh token', 401);
      }

      // Generate new tokens
      const tokens = generateTokens({
        id: session.users.id,
        email: session.users.email,
        permissions: ['user:read', 'user:write']
      });

      // Update session with new refresh token
      const { error } = await supabase
        .from('user_sessions')
        .update({
          refresh_token: tokens.refreshToken,
          expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
        })
        .eq('id', session.id);

      if (error) throw error;

      logger.info('Token refreshed successfully', { userId: session.users.id });

      return tokens;
    } catch (error) {
      logger.error('Token refresh failed', { error });
      throw error;
    }
  }

  async changePassword(userId: string, passwords: ChangePasswordDto): Promise<void> {
    try {
      // Get user
      const user = await dbHelpers.getUserById(userId);

      if (!user) {
        throw new AppError(ErrorCode.RESOURCE_NOT_FOUND, 'User not found', 404);
      }

      // Verify current password
      const isCurrentPasswordValid = await bcrypt.compare(passwords.currentPassword, user.password_hash);
      if (!isCurrentPasswordValid) {
        throw new AppError(ErrorCode.INVALID_CREDENTIALS, 'Current password is incorrect', 401);
      }

      // Hash new password
      const newPasswordHash = await bcrypt.hash(passwords.newPassword, this.saltRounds);

      // Update password
      await dbHelpers.updateUser(userId, { password_hash: newPasswordHash });

      // Invalidate all sessions
      const { error } = await supabase
        .from('user_sessions')
        .delete()
        .eq('user_id', userId);

      if (error) throw error;

      logger.info('Password changed successfully', { userId });
    } catch (error) {
      logger.error('Password change failed', { error, userId });
      throw error;
    }
  }

  async forgotPassword(email: string): Promise<void> {
    try {
      const user = await dbHelpers.getUserByEmail(email.toLowerCase());

      if (!user) {
        // Don't reveal if email exists
        logger.info('Password reset requested for non-existent email', { email });
        return;
      }

      // Generate reset token
      const resetToken = randomBytes(32).toString('hex');
      const resetExpires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

      // Update user with reset token
      await dbHelpers.updateUser(user.id, {
        password_reset_token: resetToken,
        password_reset_expires: resetExpires.toISOString()
      });

      // TODO: Send email with reset link
      logger.info('Password reset token generated', { userId: user.id, email });
    } catch (error) {
      logger.error('Forgot password failed', { error, email });
      throw error;
    }
  }

  async resetPassword(token: string, newPassword: string): Promise<void> {
    try {
      // Find user with valid reset token
      const { data: users, error } = await supabase
        .from('users')
        .select('*')
        .eq('password_reset_token', token)
        .gt('password_reset_expires', new Date().toISOString())
        .limit(1);

      if (error) throw error;
      const user = users?.[0];

      if (!user) {
        throw new AppError(ErrorCode.INVALID_CREDENTIALS, 'Invalid or expired reset token', 401);
      }

      // Hash new password
      const passwordHash = await bcrypt.hash(newPassword, this.saltRounds);

      // Update password and clear reset token
      await dbHelpers.updateUser(user.id, {
        password_hash: passwordHash,
        password_reset_token: null,
        password_reset_expires: null
      });

      // Invalidate all sessions
      const { error: sessionError } = await supabase
        .from('user_sessions')
        .delete()
        .eq('user_id', user.id);

      if (sessionError) throw sessionError;

      logger.info('Password reset successfully', { userId: user.id });
    } catch (error) {
      logger.error('Password reset failed', { error });
      throw error;
    }
  }

  async getUserProfile(userId: string): Promise<UserResponse> {
    try {
      const user = await dbHelpers.getUserById(userId);

      if (!user) {
        throw new AppError(ErrorCode.RESOURCE_NOT_FOUND, 'User not found', 404);
      }

      return this.formatUserResponse(user);
    } catch (error) {
      logger.error('Get user profile failed', { error, userId });
      throw error;
    }
  }

  private formatUserResponse(user: any): UserResponse {
    return {
      id: user.id,
      email: user.email,
      username: user.first_name === 'Admin' ? 'Admin' : undefined,
      firstName: user.first_name,
      lastName: user.last_name,
      avatarUrl: user.avatar_url,
      emailVerified: user.email_verified,
      subscriptionTier: user.subscription_tier,
      createdAt: new Date(user.created_at)
    };
  }
}

export const authService = new AuthService();