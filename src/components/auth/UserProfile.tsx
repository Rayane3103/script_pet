import React, { useState } from 'react';
import { useAuth } from './AuthContext';
import { Button } from './Button';
import { Input } from './Input';

interface UserProfileProps {
  onClose?: () => void;
}

export function UserProfile({ onClose }: UserProfileProps) {
  const { user, updateProfile, signOut } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [fullName, setFullName] = useState(user?.profile?.full_name || '');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleSave = async () => {
    if (!fullName.trim()) {
      setError('Full name is required');
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      await updateProfile({ full_name: fullName });
      setSuccess('Profile updated successfully');
      setIsEditing(false);
    } catch (error: any) {
      setError(error.message || 'Failed to update profile');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignOut = async () => {
    setIsLoading(true);
    try {
      console.log('Attempting to sign out...');
      await signOut();
      console.log('Sign out successful');
      // Close the profile modal after successful logout
      onClose?.();
    } catch (error: any) {
      console.error('Sign out error:', error);
      setError(error.message || 'Failed to sign out');
    } finally {
      setIsLoading(false);
    }
  };

  const initials = (user?.profile?.full_name || user?.email || '')
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase();

  return (
    <div className="bg-white rounded-lg shadow-lg p-6 max-w-md w-full">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold text-gray-900">Profile</h2>
        {onClose && (
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>

      {error && (
        <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200">
          <p className="text-sm text-red-700">{error}</p>
        </div>
      )}

      {success && (
        <div className="mb-4 p-3 rounded-lg bg-green-50 border border-green-200">
          <p className="text-sm text-green-700">{success}</p>
        </div>
      )}

      <div className="flex flex-col items-center mb-6">
        <div className="h-20 w-20 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-full flex items-center justify-center text-white text-xl font-semibold mb-4">
          {user?.profile?.avatar_url ? (
            <img
              src={user.profile.avatar_url}
              alt="Profile"
              className="h-20 w-20 rounded-full object-cover"
            />
          ) : (
            initials
          )}
        </div>

        {isEditing ? (
          <div className="w-full space-y-4">
            <Input
              label="Full Name"
              type="text"
              value={fullName}
              onChange={setFullName}
              placeholder="Enter your full name"
            />
            <div className="flex space-x-3">
              <Button
                onClick={handleSave}
                loading={isLoading}
                size="sm"
                className="flex-1"
              >
                Save
              </Button>
              <Button
                onClick={() => {
                  setIsEditing(false);
                  setFullName(user?.profile?.full_name || '');
                  setError(null);
                  setSuccess(null);
                }}
                variant="outline"
                size="sm"
                className="flex-1"
              >
                Cancel
              </Button>
            </div>
          </div>
        ) : (
          <div className="text-center w-full">
            <h3 className="text-lg font-medium text-gray-900">
              {user?.profile?.full_name || 'No name set'}
            </h3>
            <p className="text-sm text-gray-500 mb-4">{user?.email}</p>
            <Button
              onClick={() => setIsEditing(true)}
              variant="outline"
              size="sm"
            >
              Edit Profile
            </Button>
          </div>
        )}
      </div>

      <div className="border-t pt-4">
        <div className="text-xs text-gray-500 mb-4">
          <p>Member since: {user?.profile?.created_at ? new Date(user.profile.created_at).toLocaleDateString() : 'Unknown'}</p>
        </div>
        
        <Button
          onClick={handleSignOut}
          variant="outline"
          fullWidth
          loading={isLoading}
          className="text-red-600 border-red-300 hover:border-red-400 hover:bg-red-50"
        >
          Sign Out
        </Button>
      </div>
    </div>
  );
}
