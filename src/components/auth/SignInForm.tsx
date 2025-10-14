import React, { useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { Button } from './Button';
import { Input } from './Input';
import { getAuthErrorInfo, ValidationHelpers } from './authErrorHandler';

interface SignInFormProps {
  onSuccess: (message?: string) => void;
  onError: (error: any) => void; // Changed to accept error object instead of string
  onSignUpClick: () => void;
  onForgotPasswordClick: () => void;
}

export function SignInForm({ onSuccess, onError, onSignUpClick, onForgotPasswordClick }: SignInFormProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [validationErrors, setValidationErrors] = useState<{
    email?: string;
    password?: string;
  }>({});
  const [touched, setTouched] = useState<{
    email?: boolean;
    password?: boolean;
  }>({});
  const { signIn, signInWithGoogle } = useAuth();

  // Real-time validation
  useEffect(() => {
    const errors: typeof validationErrors = {};
    
    if (touched.email) {
      const emailError = ValidationHelpers.email(email);
      if (emailError) errors.email = emailError;
    }
    
    if (touched.password) {
      const passwordError = ValidationHelpers.password(password);
      if (passwordError) errors.password = passwordError;
    }
    
    setValidationErrors(errors);
  }, [email, password, touched]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Mark all fields as touched for validation
    setTouched({ email: true, password: true });
    
    // Check for validation errors
    const emailError = ValidationHelpers.email(email);
    const passwordError = ValidationHelpers.password(password);
    
    if (emailError || passwordError) {
      setValidationErrors({
        email: emailError || undefined,
        password: passwordError || undefined,
      });
      return;
    }

    setIsLoading(true);
    try {
      await signIn(email, password);
      onSuccess('Welcome back!');
    } catch (error: any) {
      const errorInfo = getAuthErrorInfo(error);
      onError(errorInfo);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    try {
      await signInWithGoogle();
      onSuccess('Signing in with Google...');
    } catch (error: any) {
      const errorInfo = getAuthErrorInfo(error);
      onError(errorInfo);
    } finally {
      setIsLoading(false);
    }
  };

  const handleEmailChange = (value: string) => {
    setEmail(value);
    if (touched.email) {
      setTouched(prev => ({ ...prev, email: true }));
    }
  };

  const handlePasswordChange = (value: string) => {
    setPassword(value);
    if (touched.password) {
      setTouched(prev => ({ ...prev, password: true }));
    }
  };

  const handleEmailBlur = () => {
    setTouched(prev => ({ ...prev, email: true }));
  };

  const handlePasswordBlur = () => {
    setTouched(prev => ({ ...prev, password: true }));
  };

  return (
    <form className="space-y-6" onSubmit={handleSubmit}>
      <div>
        <Input
          label="Email address"
          type="email"
          value={email}
          onChange={handleEmailChange}
          onBlur={handleEmailBlur}
          placeholder="Enter your email"
          required
          autoComplete="email"
          error={validationErrors.email}
        />
      </div>

      <div>
        <Input
          label="Password"
          type="password"
          value={password}
          onChange={handlePasswordChange}
          onBlur={handlePasswordBlur}
          placeholder="Enter your password"
          required
          autoComplete="current-password"
          error={validationErrors.password}
        />
      </div>

      <div className="flex items-center justify-between">
        <label className="flex items-center">
          <input
            type="checkbox"
            className="h-4 w-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
          />
          <span className="ml-2 text-sm text-gray-600">Remember me</span>
        </label>
        <button
          type="button"
          onClick={onForgotPasswordClick}
          className="text-sm text-indigo-600 hover:text-indigo-500 font-medium"
        >
          Forgot password?
        </button>
      </div>

      <div className="space-y-4">
        <Button
          type="submit"
          variant="primary"
          size="lg"
          fullWidth
          loading={isLoading}
          disabled={!email || !password || Object.keys(validationErrors).length > 0}
        >
          Sign in
        </Button>

        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-300" />
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="px-2 bg-white text-gray-500">Or continue with</span>
          </div>
        </div>

        <Button
          type="button"
          variant="outline"
          size="lg"
          fullWidth
          onClick={handleGoogleSignIn}
          loading={isLoading}
        >
          <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
            <path
              fill="currentColor"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="currentColor"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="currentColor"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
            />
            <path
              fill="currentColor"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
            />
          </svg>
          Continue with Google
        </Button>
      </div>

      <div className="text-center">
        <span className="text-sm text-gray-600">
          Don't have an account?{' '}
          <button
            type="button"
            onClick={onSignUpClick}
            className="text-indigo-600 hover:text-indigo-500 font-medium"
          >
            Sign up
          </button>
        </span>
      </div>
    </form>
  );
}
