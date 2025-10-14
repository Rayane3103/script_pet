import { getSupabaseClient, type Database } from '../lib/supabaseClient';
import type { User, Session, AuthError } from '@supabase/supabase-js';

export interface AuthUser extends User {
  profile?: Database['public']['Tables']['users']['Row'];
}

export interface AuthState {
  user: AuthUser | null;
  session: Session | null;
  loading: boolean;
}

export interface SignUpData {
  email: string;
  password: string;
  fullName?: string;
}

export interface SignInData {
  email: string;
  password: string;
}

export interface UpdateProfileData {
  full_name?: string;
  avatar_url?: string;
}

class AuthService {
  private supabase = getSupabaseClient();

  // Sign up with email and password
  async signUp({ email, password, fullName }: SignUpData) {
    if (!this.supabase) throw new Error('Supabase is not configured');

    const { data, error } = await this.supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
        },
      },
    });

    if (error) throw error;
    return data;
  }

  // Sign in with email and password
  async signIn({ email, password }: SignInData) {
    if (!this.supabase) throw new Error('Supabase is not configured');

    const { data, error } = await this.supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) throw error;
    return data;
  }

  // Sign in with Google
  async signInWithGoogle() {
    if (!this.supabase) throw new Error('Supabase is not configured');

    const { data, error } = await this.supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/`,
      },
    });

    if (error) throw error;
    return data;
  }

  // Sign out
  async signOut() {
    if (!this.supabase) throw new Error('Supabase is not configured');

    const { error } = await this.supabase.auth.signOut();
    if (error) throw error;
  }

  // Get current session
  async getSession() {
    if (!this.supabase) return { data: { session: null }, error: null };

    return await this.supabase.auth.getSession();
  }

  // Get current user with profile
  async getCurrentUser(): Promise<AuthUser | null> {
    if (!this.supabase) return null;

    const { data: { user } } = await this.supabase.auth.getUser();
    if (!user) return null;

    // Get user profile - use maybeSingle() to handle cases where no profile exists
    const { data: profile, error } = await this.supabase
      .from('users')
      .select('*')
      .eq('id', user.id)
      .maybeSingle();

    // Log profile fetch error for debugging, but don't fail the auth
    if (error) {
      console.warn('Profile fetch error (non-critical):', error);
    }

    return {
      ...user,
      profile: profile || undefined,
    };
  }

  // Update user profile
  async updateProfile(updates: UpdateProfileData) {
    if (!this.supabase) throw new Error('Supabase is not configured');

    const { data: { user } } = await this.supabase.auth.getUser();
    if (!user) throw new Error('No authenticated user');

    const updateData: Database['public']['Tables']['users']['Update'] = {
      ...updates,
      updated_at: new Date().toISOString(),
    };

    const { data, error } = await this.supabase
      .from('users')
      .update(updateData)
      .eq('id', user.id)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  // Reset password
  async resetPassword(email: string) {
    if (!this.supabase) throw new Error('Supabase is not configured');

    const { data, error } = await this.supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });

    if (error) throw error;
    return data;
  }

  // Update password
  async updatePassword(password: string) {
    if (!this.supabase) throw new Error('Supabase is not configured');

    const { data, error } = await this.supabase.auth.updateUser({
      password,
    });

    if (error) throw error;
    return data;
  }

  // Subscribe to auth state changes
  onAuthStateChange(callback: (event: string, session: Session | null) => void) {
    if (!this.supabase) return { data: { subscription: null } };

    return this.supabase.auth.onAuthStateChange(callback);
  }
}

export const authService = new AuthService();
