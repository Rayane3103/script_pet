import React from 'react';
import { AuthProvider, useAuth, Auth } from './components/auth';
import { VideoUploadPage } from './pages/VideoUploadPage';
import { LoadingSpinner } from './components/auth/LoadingSpinner';

function AppContent() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-50 via-white to-cyan-50">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!user) {
    return <Auth onSuccess={() => {}} />;
  }

  return <VideoUploadPage />;
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;


