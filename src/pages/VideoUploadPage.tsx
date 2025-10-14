import React, { useState } from 'react';
import { DragDropZone } from '../components/VideoUploader/DragDropZone';
import { ErrorBanner } from '../components/VideoUploader/ErrorBanner';
import { InlineProgress } from '../components/VideoUploader/Progress';
import type { ProgressState } from '../components/VideoUploader/types';
import { DEFAULT_ALLOWED, DEFAULT_MAX_BYTES, validateFile } from '../components/VideoUploader/utils';
import { isSupabaseConfigured } from '../lib/supabaseClient';
import { uploadVideoToSupabase, upsertScriptRow } from '../services/supabaseStorage';
import { generateScriptFromVideo } from '../services/gemini';
import { useAuth } from '../components/auth/AuthContext';
import { UserProfile } from '../components/auth/UserProfile';

const ACCEPT = DEFAULT_ALLOWED.map((f) => `video/${f}`).join(',');

export function VideoUploadPage() {
  const { user } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const [globalProgress, setGlobalProgress] = useState<ProgressState | null>(null);
  const [showProfile, setShowProfile] = useState(false);

  type ItemStatus = 'queued' | 'uploading' | 'uploaded' | 'processing' | 'saving' | 'done' | 'error';
  interface UploadItem {
    id: string;
    file: File;
    name: string;
    size: number;
    status: ItemStatus;
    progress: number;
    publicUrl?: string;
    script?: string;
    error?: string;
  }

  const [items, setItems] = useState<UploadItem[]>([]);

  function reset() {
    setError(null);
    setGlobalProgress(null);
    setItems([]);
  }

  async function prepareVideosFromFiles(files: File[]) {
    setError(null);
    if (!isSupabaseConfigured()) {
      setError('Supabase is not configured');
      return;
    }

    if (!user) {
      setError('Please sign in to upload videos');
      return;
    }

    console.log('User authenticated:', user.email);
    const bucket = process.env.REACT_APP_SUPABASE_BUCKET;

    for (const f of files) {
      const v = validateFile(f, DEFAULT_MAX_BYTES);
      if (v) {
        setError(v);
        continue;
      }

      const newItem: UploadItem = {
        id: `${Date.now()}-${f.name}-${Math.random().toString(36).slice(2)}`,
        file: f,
        name: f.name,
        size: f.size,
        status: 'uploading',
        progress: 5,
      };

      // Add item to UI immediately
      setItems((prev) => [...prev, newItem]);

      try {
        // Upload immediately to Supabase with real-time progress
        console.log(`Starting upload for ${f.name}...`);
        
        const uploaded = await uploadVideoToSupabase({ 
          file: f, 
          fileName: f.name, 
          contentType: f.type || 'video/mp4', 
          bucket: bucket || undefined,
          onProgress: (progress) => {
            // Update progress in real-time
            setItems((prev) => prev.map((it) => 
              it.id === newItem.id 
                ? { ...it, progress: Math.round(progress) }
                : it
            ));
          }
        });
        
        console.log(`Upload completed for ${f.name}:`, uploaded);

        // Update with upload success
        setItems((prev) => prev.map((it) => 
          it.id === newItem.id 
            ? { ...it, publicUrl: uploaded.publicUrl, progress: 100, status: 'uploaded' }
            : it
        ));
      } catch (e) {
        console.error(`Upload failed for ${f.name}:`, e);
        const message = e instanceof Error ? e.message : 'Upload failed';
        setItems((prev) => prev.map((it) => 
          it.id === newItem.id 
            ? { ...it, status: 'error', error: message }
            : it
        ));
        setError(`Failed to upload ${f.name}: ${message}`);
      }
    }
  }

  async function processAll() {
    // Only process uploaded videos (those with publicUrl)
    const uploadedItems = items.filter(item => item.status === 'uploaded' && item.publicUrl);
    
    if (!uploadedItems.length) {
      setError('No uploaded videos to process. Please upload videos first.');
      return;
    }
    
    setError(null);
    setGlobalProgress({ percent: 5, label: 'Starting script generation…' });

    for (let i = 0; i < uploadedItems.length; i++) {
      const item = uploadedItems[i];
      if (!item) continue; // TypeScript safety check
      
      try {
        // Gemini API call
        setItems((prev) => prev.map((it) => it.id === item.id ? { ...it, status: 'processing', progress: 20 } : it));
        const script = await generateScriptFromVideo({ videoUrl: item.publicUrl!, fileName: item.name });
        setItems((prev) => prev.map((it) => it.id === item.id ? { ...it, script, progress: 70 } : it));

        // Save to Supabase database
        setItems((prev) => prev.map((it) => it.id === item.id ? { ...it, status: 'saving', progress: 90 } : it));
        await upsertScriptRow({ file_name: item.name, video_url: item.publicUrl!, script_text: script });
        setItems((prev) => prev.map((it) => it.id === item.id ? { ...it, status: 'done', progress: 100 } : it));
      } catch (e) {
        const message = e instanceof Error ? e.message : 'Processing failed';
        setItems((prev) => prev.map((it) => it.id === item.id ? { ...it, status: 'error', error: message } : it));
        setError(`Failed to process ${item.name}: ${message}`);
      }
      setGlobalProgress({ 
        percent: Math.round(((i + 1) / uploadedItems.length) * 100), 
        label: `Generated scripts for ${i + 1} of ${uploadedItems.length} videos` 
      });
    }

    setTimeout(() => setGlobalProgress(null), 500);
  }

  function remove() {
    reset();
  }

  const userName = user?.profile?.full_name || user?.email?.split('@')[0] || 'User';
  const userInitials = (user?.profile?.full_name || user?.email || '')
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase();

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-cyan-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="mx-auto max-w-6xl px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="h-10 w-10 flex items-center justify-center rounded-full bg-gradient-to-r from-indigo-500 to-purple-600 shadow-lg">
                <svg
                  className="h-5 w-5 text-white"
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
              <div>
                <h1 className="text-xl font-bold text-gray-900 bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                  Script Pet
                </h1>
                <p className="text-sm text-gray-600">Generate scripts from your videos</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-600">Welcome, {userName}!</span>
              <button
                onClick={() => setShowProfile(true)}
                className="h-8 w-8 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-full flex items-center justify-center text-white text-sm font-medium hover:shadow-lg transition-shadow"
              >
                {user?.profile?.avatar_url ? (
                  <img
                    src={user.profile.avatar_url}
                    alt="Profile"
                    className="h-8 w-8 rounded-full object-cover"
                  />
                ) : (
                  userInitials
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Profile Modal */}
      {showProfile && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <UserProfile onClose={() => setShowProfile(false)} />
        </div>
      )}

      <div className="mx-auto max-w-6xl px-4 py-8">
        <div className="grid gap-8 lg:grid-cols-2">
          <div className="rounded-2xl bg-white shadow-xl border border-gray-100">
            <div className="p-6 sm:p-8">
              <div className="mb-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Upload Videos</h2>
                <p className="text-gray-600">Drop videos here to upload instantly, then generate scripts</p>
              </div>
              <div className="space-y-4">
                <DragDropZone onFiles={prepareVideosFromFiles} accept={ACCEPT} multiple />
                <ErrorBanner message={error} />
                <InlineProgress state={globalProgress} />
              </div>
            </div>
          </div>

          <div className="lg:sticky lg:top-10 self-start">
            <div className="rounded-2xl border border-gray-200 bg-white shadow-xl p-6">
              <div className="mb-4">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Processing Queue</h3>
                <p className="text-sm text-gray-600">Track your video processing progress</p>
              </div>
              
              {items.length === 0 ? (
                <div className="py-12 text-center">
                  <div className="mx-auto h-12 w-12 flex items-center justify-center rounded-full bg-gray-100 mb-4">
                    <svg className="h-6 w-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 4V2a1 1 0 011-1h8a1 1 0 011 1v2M7 4h10M7 4v16a2 2 0 002 2h6a2 2 0 002-2V4" />
                    </svg>
                  </div>
                  <p className="text-gray-500">Selected videos will appear here</p>
                </div>
              ) : (
                <ul className="space-y-4">
                  {items.map((it) => (
                    <li key={it.id} className="p-4 border border-gray-200 rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <div className="min-w-0 flex-1">
                          <p className="font-medium text-gray-900 truncate">{it.name}</p>
                          <p className="text-sm text-gray-500">{(it.size/1024/1024).toFixed(1)} MB</p>
                        </div>
                        {it.publicUrl && (
                          <a 
                            href={it.publicUrl} 
                            target="_blank" 
                            rel="noreferrer" 
                            className="text-sm text-indigo-600 hover:text-indigo-500 font-medium hover:underline"
                          >
                            View Video
                          </a>
                        )}
                      </div>
                      
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-sm">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            it.status === 'done' ? 'bg-green-100 text-green-800' :
                            it.status === 'error' ? 'bg-red-100 text-red-800' :
                            it.status === 'processing' ? 'bg-blue-100 text-blue-800' :
                            it.status === 'uploaded' ? 'bg-indigo-100 text-indigo-800' :
                            it.status === 'saving' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-gray-100 text-gray-800'
                          }`}>
                            {it.status}
                          </span>
                          <span className="text-gray-500">{it.progress}%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div 
                            className={`h-2 rounded-full transition-all duration-300 ${
                              it.status === 'error' ? 'bg-red-500' : 'bg-gradient-to-r from-indigo-500 to-purple-600'
                            }`} 
                            style={{ width: `${it.progress}%` }} 
                          />
                        </div>
                        {it.error && (
                          <p className="text-xs text-red-600 bg-red-50 p-2 rounded">{it.error}</p>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            
            <div className="mt-6 flex gap-3">
              <button
                type="button"
                disabled={items.filter(item => item.status === 'uploaded').length === 0}
                onClick={processAll}
                className={`flex-1 rounded-lg px-4 py-3 text-white font-medium transition-all ${
                  items.filter(item => item.status === 'uploaded').length > 0
                    ? 'bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 shadow-lg hover:shadow-xl' 
                    : 'bg-gray-400 cursor-not-allowed'
                }`}
              >
                <svg className="w-5 h-5 mr-2 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14.828 14.828a4 4 0 01-5.656 0M9 10h1m4 0h1m-6 4h8m-4-8V4a1 1 0 011-1h2a1 1 0 011 1v2M5 7h14a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2V9a2 2 0 012-2z" />
                </svg>
                Generate Scripts ({items.filter(item => item.status === 'uploaded').length} uploaded)
              </button>
              <button 
                type="button" 
                onClick={remove} 
                className="px-4 py-3 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 font-medium transition-colors"
              >
                Clear All
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}


