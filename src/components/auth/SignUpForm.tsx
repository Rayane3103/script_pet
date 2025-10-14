import React, { useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { Button } from './Button';
import { Input } from './Input';
import { getAuthErrorInfo, ValidationHelpers } from './authErrorHandler';

interface SignUpFormProps {
  onSuccess: (message?: string) => void;
  onError: (error: any) => void; // Changed to accept error object instead of string
  onSignInClick: () => void;
}

export function SignUpForm({ onSuccess, onError, onSignInClick }: SignUpFormProps) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [validationErrors, setValidationErrors] = useState<{
    fullName?: string;
    email?: string;
    password?: string;
    confirmPassword?: string;
  }>({});
  const [touched, setTouched] = useState<{
    fullName?: boolean;
    email?: boolean;
    password?: boolean;
    confirmPassword?: boolean;
  }>({});
  const { signUp, signInWithGoogle } = useAuth();

  // Real-time validation
  useEffect(() => {
    const errors: typeof validationErrors = {};
    
    if (touched.fullName) {
      const nameError = ValidationHelpers.fullName(fullName);
      if (nameError) errors.fullName = nameError;
    }
    
    if (touched.email) {
      const emailError = ValidationHelpers.email(email);
      if (emailError) errors.email = emailError;
    }
    
    if (touched.password) {
      const passwordError = ValidationHelpers.password(password);
      if (passwordError) errors.password = passwordError;
    }
    
    if (touched.confirmPassword) {
      const confirmPasswordError = ValidationHelpers.confirmPassword(password, confirmPassword);
      if (confirmPasswordError) errors.confirmPassword = confirmPasswordError;
    }
    
    setValidationErrors(errors);
  }, [fullName, email, password, confirmPassword, touched]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Mark all fields as touched for validation
    setTouched({ 
      fullName: true, 
      email: true, 
      password: true, 
      confirmPassword: true 
    });
    
    // Check for validation errors
    const nameError = ValidationHelpers.fullName(fullName);
    const emailError = ValidationHelpers.email(email);
    const passwordError = ValidationHelpers.password(password);
    const confirmPasswordError = ValidationHelpers.confirmPassword(password, confirmPassword);
    
    if (nameError || emailError || passwordError || confirmPasswordError) {
      setValidationErrors({
        fullName: nameError || undefined,
        email: emailError || undefined,
        password: passwordError || undefined,
        confirmPassword: confirmPasswordError || undefined,
      });
      return;
    }

    setIsLoading(true);
    try {
      await signUp(email, password, fullName);
      onSuccess('Account created successfully! Please check your email to verify your account.');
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
      onSuccess('Signing up with Google...');
    } catch (error: any) {
      const errorInfo = getAuthErrorInfo(error);
      onError(errorInfo);
    } finally {
      setIsLoading(false);
    }
  };

  // Input handlers with touch tracking
  const handleFullNameChange = (value: string) => {
    setFullName(value);
  };

  const handleEmailChange = (value: string) => {
    setEmail(value);
  };

  const handlePasswordChange = (value: string) => {
    setPassword(value);
  };

  const handleConfirmPasswordChange = (value: string) => {
    setConfirmPassword(value);
  };

  const handleFullNameBlur = () => {
    setTouched(prev => ({ ...prev, fullName: true }));
  };

  const handleEmailBlur = () => {
    setTouched(prev => ({ ...prev, email: true }));
  };

  const handlePasswordBlur = () => {
    setTouched(prev => ({ ...prev, password: true }));
  };

  const handleConfirmPasswordBlur = () => {
    setTouched(prev => ({ ...prev, confirmPassword: true }));
  };

  return (
    <form className="space-y-6" onSubmit={handleSubmit}>
      <div>
        <Input
          label="Full name"
          type="text"
          value={fullName}
          onChange={handleFullNameChange}
          onBlur={handleFullNameBlur}
          placeholder="Enter your full name"
          required
          autoComplete="name"
          error={validationErrors.fullName}
        />
      </div>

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
          placeholder="Create a password"
          required
          autoComplete="new-password"
          helperText={!validationErrors.password ? "Must be at least 6 characters long" : undefined}
          error={validationErrors.password}
        />
      </div>

      <div>
        <Input
          label="Confirm password"
          type="password"
          value={confirmPassword}
          onChange={handleConfirmPasswordChange}
          onBlur={handleConfirmPasswordBlur}
          placeholder="Confirm your password"
          required
          autoComplete="new-password"
          error={validationErrors.confirmPassword}
        />
      </div>

      <div className="flex items-center">
        <input
          type="checkbox"
          className="h-4 w-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
          required
        />
        <label className="ml-2 text-sm text-gray-600">
          I agree to the{' '}
          <a href="#" className="text-indigo-600 hover:text-indigo-500 underline">
            Terms of Service
          </a>{' '}
          and{' '}
          <a href="#" className="text-indigo-600 hover:text-indigo-500 underline">
            Privacy Policy
          </a>
        </label>
      </div>

      <div className="space-y-4">
        <Button
          type="submit"
          variant="primary"
          size="lg"
          fullWidth
          loading={isLoading}
          disabled={!fullName || !email || !password || !confirmPassword || Object.keys(validationErrors).length > 0}
        >
          Create account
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
          Already have an account?{' '}
          <button
            type="button"
            onClick={onSignInClick}
            className="text-indigo-600 hover:text-indigo-500 font-medium"
          >
            Sign in
          </button>
        </span>
      </div>
    </form>
  );
}
