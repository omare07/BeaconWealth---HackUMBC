import dotenv from 'dotenv';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { logger } from '../utils/logger';

// Load environment variables
dotenv.config();

// Supabase configuration
const supabaseUrl = process.env.SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

if (!supabaseUrl || !supabaseServiceKey) {
  throw new Error('Missing Supabase configuration. Please check SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env');
}

// Create Supabase client instance with service role key for backend operations
export const supabase: SupabaseClient = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

// Create client for user operations (with anon key)
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY!;
export const supabaseAnon: SupabaseClient = createClient(supabaseUrl, supabaseAnonKey);

// Connect to database (test connection)
export const connectDatabase = async () => {
  try {
    // Test connection by querying a simple table or running a basic query
    const { data, error } = await supabase
      .from('users')
      .select('count', { count: 'exact', head: true });
    
    if (error && error.code !== 'PGRST116') { // PGRST116 is "table not found" which is ok for initial setup
      throw error;
    }
    
    logger.info('✅ Supabase connected successfully');
    return true;
  } catch (error) {
    logger.error('❌ Supabase connection failed', { error });
    logger.warn('⚠️  Continuing without database - API will use mock data only');
    return false;
  }
};

// Disconnect from database (Supabase handles this automatically)
export const disconnectDatabase = async () => {
  try {
    // Supabase doesn't require explicit disconnection
    logger.info('Supabase client cleaned up');
  } catch (error) {
    logger.error('Supabase cleanup failed', { error });
  }
};

// Health check
export const checkDatabaseHealth = async () => {
  try {
    const { data, error } = await supabase
      .from('users')
      .select('count', { count: 'exact', head: true });
    
    if (error && error.code !== 'PGRST116') {
      throw error;
    }
    
    return { status: 'healthy', timestamp: new Date().toISOString() };
  } catch (error) {
    logger.error('Supabase health check failed', { error });
    return { status: 'unhealthy', error: (error as Error).message, timestamp: new Date().toISOString() };
  }
};

// Helper functions for common database operations
export const dbHelpers = {
  // User operations
  async createUser(userData: any) {
    const { data, error } = await supabase
      .from('users')
      .insert(userData)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },

  async getUserById(id: string) {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', id)
      .single();
    
    if (error) throw error;
    return data;
  },

  async getUserByEmail(email: string) {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('email', email)
      .single();
    
    if (error && error.code !== 'PGRST116') throw error;
    return data;
  },

  async updateUser(id: string, updates: any) {
    const { data, error } = await supabase
      .from('users')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },

  // Session operations
  async createSession(sessionData: any) {
    const { data, error } = await supabase
      .from('user_sessions')
      .insert(sessionData)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },

  async getSessionByToken(refreshToken: string) {
    const { data, error } = await supabase
      .from('user_sessions')
      .select('*, users(*)')
      .eq('refresh_token', refreshToken)
      .single();
    
    if (error && error.code !== 'PGRST116') throw error;
    return data;
  },

  async deleteSession(id: string) {
    const { error } = await supabase
      .from('user_sessions')
      .delete()
      .eq('id', id);
    
    if (error) throw error;
  },

  // Generic operations
  async insert(table: string, data: any) {
    const { data: result, error } = await supabase
      .from(table)
      .insert(data)
      .select()
      .single();
    
    if (error) throw error;
    return result;
  },

  async select(table: string, query: any = {}) {
    let supabaseQuery = supabase.from(table).select('*');
    
    // Apply filters if provided
    Object.entries(query).forEach(([key, value]) => {
      supabaseQuery = supabaseQuery.eq(key, value);
    });
    
    const { data, error } = await supabaseQuery;
    
    if (error) throw error;
    return data;
  },

  async update(table: string, id: string, updates: any) {
    const { data, error } = await supabase
      .from(table)
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },

  async delete(table: string, id: string) {
    const { error } = await supabase
      .from(table)
      .delete()
      .eq('id', id);
    
    if (error) throw error;
  }
};

// Export the main client for direct use when needed
export { supabase as default };