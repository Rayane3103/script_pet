import React, { useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { SignInForm } from './SignInForm';
import { SignUpForm } from './SignUpForm';
import { ForgotPasswordForm } from './ForgotPasswordForm';
import { LoadingSpinner } from './LoadingSpinner';
import { ErrorAlert, SuccessAlert } from './ErrorAlert';
import type { AuthErrorInfo } from './authErrorHandler';

export type AuthMode = 'signin' | 'signup' | 'forgot-password';

interface AuthProps {
  mode?: AuthMode;
  onModeChange?: (mode: AuthMode) => void;
  onSuccess?: () => void;
}

export function Auth({ mode: initialMode = 'signin', onModeChange, onSuccess }: AuthProps) {
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [error, setError] = useState<AuthErrorInfo | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const { loading } = useAuth();


  const handleModeChange = (newMode: AuthMode) => {
    setMode(newMode);
    setError(null);
    setSuccess(null);
    onModeChange?.(newMode);
  };

  const handleSuccess = (message?: string) => {
    if (message) {
      setSuccess(message);
    }
    setError(null);
    onSuccess?.();
  };

  const handleError = (error: AuthErrorInfo) => {
    setError(error);
    setSuccess(null);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-50 via-white to-cyan-50">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-50 via-white to-cyan-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <div className="mx-auto h-16 w-16 flex items-center justify-center rounded-full bg-gradient-to-r from-indigo-500 to-purple-600 shadow-lg">
            <svg
              className="h-8 w-8 text-white"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
            </svg>
          </div>
          <h2 className="mt-6 text-3xl font-bold text-gray-900 bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
            Script Pet
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            {mode === 'signin' && 'Welcome back! Sign in to your account'}
            {mode === 'signup' && 'Create your account to get started'}
            {mode === 'forgot-password' && 'Reset your password'}
          </p>
        </div>

        <div className="bg-white shadow-2xl rounded-2xl px-8 py-10 border border-gray-100">
          {error && (
            <ErrorAlert 
              error={error} 
              onDismiss={() => setError(null)}
              className="mb-6"
            />
          )}

          {success && (
            <SuccessAlert 
              message={success} 
              onDismiss={() => setSuccess(null)}
              className="mb-6"
            />
          )}

          {mode === 'signin' && (
            <SignInForm
              onSuccess={handleSuccess}
              onError={handleError}
              onSignUpClick={() => handleModeChange('signup')}
              onForgotPasswordClick={() => handleModeChange('forgot-password')}
            />
          )}

          {mode === 'signup' && (
            <SignUpForm
              onSuccess={handleSuccess}
              onError={handleError}
              onSignInClick={() => handleModeChange('signin')}
            />
          )}

          {mode === 'forgot-password' && (
            <ForgotPasswordForm
              onSuccess={handleSuccess}
              onError={handleError}
              onBackToSignIn={() => handleModeChange('signin')}
            />
          )}
        </div>

        <div className="text-center">
          <p className="text-xs text-gray-500">
            By continuing, you agree to our{' '}
            <a href="#" className="text-indigo-600 hover:text-indigo-500 underline">
              Terms of Service
            </a>{' '}
            and{' '}
            <a href="#" className="text-indigo-600 hover:text-indigo-500 underline">
              Privacy Policy
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
