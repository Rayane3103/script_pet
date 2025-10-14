import type { AuthError } from '@supabase/supabase-js';

export interface AuthErrorInfo {
  title: string;
  message: string;
  type: 'error' | 'warning' | 'info';
  actionable?: boolean;
  suggestion?: string;
}

// Map of common Supabase auth error messages to user-friendly versions
const ERROR_MESSAGES_MAP: Record<string, AuthErrorInfo> = {
  // Sign in errors
  'Invalid login credentials': {
    title: 'Sign In Failed',
    message: 'The email or password you entered is incorrect.',
    type: 'error',
    actionable: true,
    suggestion: 'Please check your credentials and try again, or reset your password if you\'ve forgotten it.'
  },
  'Email not confirmed': {
    title: 'Email Not Verified',
    message: 'Please verify your email address before signing in.',
    type: 'warning',
    actionable: true,
    suggestion: 'Check your inbox for a verification email and click the link to activate your account.'
  },
  'Email link is invalid or has expired': {
    title: 'Email Not Verified',
    message: 'Please verify your email address before signing in.',
    type: 'warning',
    actionable: true,
    suggestion: 'Check your inbox for a verification email and click the link to activate your account.'
  },
  'Confirm your email': {
    title: 'Email Not Verified',
    message: 'Please verify your email address before signing in.',
    type: 'warning',
    actionable: true,
    suggestion: 'Check your inbox for a verification email and click the link to activate your account.'
  },
  'Too many requests': {
    title: 'Too Many Attempts',
    message: 'You\'ve made too many sign-in attempts.',
    type: 'warning',
    actionable: true,
    suggestion: 'Please wait a few minutes before trying again.'
  },
  'User not found': {
    title: 'Account Not Found',
    message: 'No account exists with this email address.',
    type: 'error',
    actionable: true,
    suggestion: 'Please check your email address or create a new account.'
  },

  // Sign up errors
  'User already registered': {
    title: 'Account Already Exists',
    message: 'An account with this email address already exists.',
    type: 'warning',
    actionable: true,
    suggestion: 'Try signing in instead, or use the password reset option if you\'ve forgotten your password.'
  },
  'Signup disabled': {
    title: 'Registration Unavailable',
    message: 'New account registration is currently disabled.',
    type: 'info',
    actionable: false,
    suggestion: 'Please try again later or contact support for assistance.'
  },
  'Password should be at least 6 characters': {
    title: 'Password Too Short',
    message: 'Your password must be at least 6 characters long.',
    type: 'error',
    actionable: true,
    suggestion: 'Please choose a longer password with a mix of letters, numbers, and symbols.'
  },
  'Unable to validate email address: invalid format': {
    title: 'Invalid Email',
    message: 'Please enter a valid email address.',
    type: 'error',
    actionable: true,
    suggestion: 'Make sure your email follows the format: example@email.com'
  },

  // Password reset errors
  'For security purposes, you can only request this once every 60 seconds': {
    title: 'Reset Request Limit',
    message: 'Password reset emails can only be sent once per minute.',
    type: 'warning',
    actionable: true,
    suggestion: 'Please wait a moment before requesting another reset email.'
  },

  // Network and server errors
  'Failed to fetch': {
    title: 'Connection Problem',
    message: 'Unable to connect to our servers.',
    type: 'error',
    actionable: true,
    suggestion: 'Please check your internet connection and try again.'
  },
  'Network request failed': {
    title: 'Network Error',
    message: 'There was a problem with your internet connection.',
    type: 'error',
    actionable: true,
    suggestion: 'Please check your connection and try again.'
  },

  // OAuth errors
  'OAuth error': {
    title: 'Sign In With Google Failed',
    message: 'There was a problem signing in with Google.',
    type: 'error',
    actionable: true,
    suggestion: 'Please try again, or use email and password instead.'
  },

  // Session errors
  'Invalid session': {
    title: 'Session Expired',
    message: 'Your session has expired.',
    type: 'warning',
    actionable: true,
    suggestion: 'Please sign in again to continue.'
  },
  'Unauthorized': {
    title: 'Access Denied',
    message: 'You don\'t have permission to perform this action.',
    type: 'error',
    actionable: true,
    suggestion: 'Please sign in with the correct account or contact support.'
  }
};

// Default error for unknown cases
const DEFAULT_ERROR: AuthErrorInfo = {
  title: 'Something Went Wrong',
  message: 'An unexpected error occurred during authentication.',
  type: 'error',
  actionable: true,
  suggestion: 'Please try again. If the problem persists, contact our support team.'
};

/**
 * Converts Supabase auth errors into user-friendly error information
 */
export function getAuthErrorInfo(error: unknown): AuthErrorInfo {
  // Handle null/undefined errors
  if (!error) {
    return DEFAULT_ERROR;
  }

  let errorMessage = '';
  
  // Extract error message from different error types
  if (typeof error === 'string') {
    errorMessage = error;
  } else if (error instanceof Error) {
    errorMessage = error.message;
  } else if (typeof error === 'object' && error !== null && 'message' in error) {
    errorMessage = String((error as any).message);
  }

  // Look for exact matches first
  const exactMatch = ERROR_MESSAGES_MAP[errorMessage];
  if (exactMatch) {
    return exactMatch;
  }

  // Look for partial matches (case-insensitive)
  const lowerErrorMessage = errorMessage.toLowerCase();
  for (const [key, value] of Object.entries(ERROR_MESSAGES_MAP)) {
    if (lowerErrorMessage.includes(key.toLowerCase()) || key.toLowerCase().includes(lowerErrorMessage)) {
      return value;
    }
  }

  // Special handling for specific error patterns
  if (lowerErrorMessage.includes('email') && lowerErrorMessage.includes('invalid')) {
    return ERROR_MESSAGES_MAP['Unable to validate email address: invalid format'] || DEFAULT_ERROR;
  }

  if (lowerErrorMessage.includes('password') && lowerErrorMessage.includes('6')) {
    return ERROR_MESSAGES_MAP['Password should be at least 6 characters'] || DEFAULT_ERROR;
  }

  if (lowerErrorMessage.includes('rate limit') || lowerErrorMessage.includes('too many')) {
    return ERROR_MESSAGES_MAP['Too many requests'] || DEFAULT_ERROR;
  }

  if (lowerErrorMessage.includes('network') || lowerErrorMessage.includes('fetch')) {
    return ERROR_MESSAGES_MAP['Failed to fetch'] || DEFAULT_ERROR;
  }

  // Check for email confirmation errors with various wordings
  if (
    lowerErrorMessage.includes('email') && 
    (lowerErrorMessage.includes('confirm') || 
     lowerErrorMessage.includes('verify') || 
     lowerErrorMessage.includes('not confirmed') ||
     lowerErrorMessage.includes('not verified'))
  ) {
    return ERROR_MESSAGES_MAP['Email not confirmed'] || DEFAULT_ERROR;
  }

  // Return default error with original message for debugging
  return {
    ...DEFAULT_ERROR,
    message: errorMessage || DEFAULT_ERROR.message
  };
}

/**
 * Client-side validation helpers
 */
export const ValidationHelpers = {
  email: (email: string): string | null => {
    if (!email) return 'Email is required';
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) return 'Please enter a valid email address';
    return null;
  },

  password: (password: string): string | null => {
    if (!password) return 'Password is required';
    if (password.length < 6) return 'Password must be at least 6 characters long';
    return null;
  },

  confirmPassword: (password: string, confirmPassword: string): string | null => {
    if (!confirmPassword) return 'Please confirm your password';
    if (password !== confirmPassword) return 'Passwords do not match';
    return null;
  },

  fullName: (fullName: string): string | null => {
    if (!fullName || !fullName.trim()) return 'Full name is required';
    if (fullName.trim().length < 2) return 'Full name must be at least 2 characters long';
    return null;
  }
};
