import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { authService, type AuthUser, type AuthState } from '../../services/auth';
import type { Session } from '@supabase/supabase-js';

interface AuthContextType extends AuthState {
  signUp: (email: string, password: string, fullName?: string) => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  updateProfile: (updates: { full_name?: string; avatar_url?: string }) => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  // Debug loading state changes
  const setLoadingWithLog = (newLoading: boolean) => {
    console.log('AuthContext: Global loading state changing from', loading, 'to', newLoading);
    setLoading(newLoading);
  };

  useEffect(() => {
    // Get initial session
    authService.getSession().then(({ data: { session } }) => {
      console.log('Initial session:', session?.user?.email || 'No session');
      setSession(session);
      if (session?.user) {
        authService.getCurrentUser().then((user) => {
          console.log('Initial user loaded:', user?.email || 'No user');
          setUser(user);
        });
      }
      setLoadingWithLog(false);
    });

    // Listen for auth changes
    const { data: { subscription } } = authService.onAuthStateChange(
      async (event, session) => {
        console.log('Auth state change:', event, session?.user?.email || 'No session');
        setSession(session);
        if (session?.user) {
          try {
            const currentUser = await authService.getCurrentUser();
            console.log('User loaded after auth change:', currentUser?.email || 'No user');
            setUser(currentUser);
          } catch (error) {
            console.error('Error loading user after auth change:', error);
            setUser(null);
          }
        } else {
          setUser(null);
        }
        setLoadingWithLog(false);
      }
    );

    return () => subscription?.unsubscribe();
  }, []);

  const signUp = async (email: string, password: string, fullName?: string) => {
    // Don't set global loading state for sign up attempts
    // Let the form handle its own loading state
    try {
      await authService.signUp({ email, password, fullName });
      // Note: User will be set through the auth state change listener
    } catch (error) {
      throw error;
    }
  };

  const signIn = async (email: string, password: string) => {
    // Don't set global loading state for sign in attempts
    // Let the form handle its own loading state
    try {
      console.log('Attempting sign in for:', email);
      const result = await authService.signIn({ email, password });
      console.log('Sign in successful:', result.user?.email);
      // Note: User will be set through the auth state change listener
    } catch (error) {
      console.error('Sign in error:', error);
      throw error; // Re-throw so the form can handle it
    }
  };

  const signInWithGoogle = async () => {
    // Don't set global loading state for Google sign in attempts
    // Let the form handle its own loading state
    try {
      await authService.signInWithGoogle();
      // Note: User will be set through the auth state change listener
    } catch (error) {
      throw error;
    }
  };

  const signOut = async () => {
    setLoadingWithLog(true);
    try {
      console.log('Starting sign out process...');
      await authService.signOut();
      console.log('Auth service sign out completed');
      
      // Immediately clear local state
      setUser(null);
      setSession(null);
      console.log('Local auth state cleared');
      
    } catch (error) {
      console.error('Sign out error:', error);
      // Even if there's an error, clear local state for security
      setUser(null);
      setSession(null);
      throw error;
    } finally {
      setLoadingWithLog(false);
    }
  };

  const updateProfile = async (updates: { full_name?: string; avatar_url?: string }) => {
    if (!user) throw new Error('No authenticated user');
    
    const updatedProfile = await authService.updateProfile(updates);
    setUser(prev => prev ? { ...prev, profile: updatedProfile } : null);
  };

  const resetPassword = async (email: string) => {
    await authService.resetPassword(email);
  };

  const value: AuthContextType = {
    user,
    session,
    loading,
    signUp,
    signIn,
    signInWithGoogle,
    signOut,
    updateProfile,
    resetPassword,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
