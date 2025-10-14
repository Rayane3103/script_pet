import React, { useState } from 'react';
import { useAuth } from './AuthContext';
import { Button } from './Button';
import { Input } from './Input';
import { getAuthErrorInfo, ValidationHelpers } from './authErrorHandler';

interface ForgotPasswordFormProps {
  onSuccess: (message?: string) => void;
  onError: (error: any) => void; // Changed to accept error object instead of string
  onBackToSignIn: () => void;
}

export function ForgotPasswordForm({ onSuccess, onError, onBackToSignIn }: ForgotPasswordFormProps) {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [emailError, setEmailError] = useState<string | null>(null);
  const { resetPassword } = useAuth();

  const handleEmailChange = (value: string) => {
    setEmail(value);
    // Clear error when user starts typing
    if (emailError) {
      setEmailError(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate email
    const emailValidationError = ValidationHelpers.email(email);
    if (emailValidationError) {
      setEmailError(emailValidationError);
      return;
    }

    setIsLoading(true);
    try {
      await resetPassword(email);
      onSuccess('Password reset email sent! Please check your inbox.');
    } catch (error: any) {
      const errorInfo = getAuthErrorInfo(error);
      onError(errorInfo);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form className="space-y-6" onSubmit={handleSubmit}>
      <div className="text-center">
        <div className="mx-auto h-12 w-12 flex items-center justify-center rounded-full bg-indigo-100">
          <svg
            className="h-6 w-6 text-indigo-600"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
            />
          </svg>
        </div>
        <h3 className="mt-4 text-lg font-medium text-gray-900">Forgot your password?</h3>
        <p className="mt-2 text-sm text-gray-600">
          No worries! Enter your email address below and we'll send you a link to reset your password.
        </p>
      </div>

      <div>
        <Input
          label="Email address"
          type="email"
          value={email}
          onChange={handleEmailChange}
          placeholder="Enter your email"
          required
          autoComplete="email"
          error={emailError || undefined}
        />
      </div>

      <div className="space-y-4">
        <Button
          type="submit"
          variant="primary"
          size="lg"
          fullWidth
          loading={isLoading}
          disabled={!email}
        >
          Send reset email
        </Button>

        <Button
          type="button"
          variant="ghost"
          size="lg"
          fullWidth
          onClick={onBackToSignIn}
        >
          <svg
            className="w-4 h-4 mr-2"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M10 19l-7-7m0 0l7-7m-7 7h18"
            />
          </svg>
          Back to sign in
        </Button>
      </div>
    </form>
  );
}
