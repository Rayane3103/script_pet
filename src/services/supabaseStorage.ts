import { getSupabaseClient, type Database } from '../lib/supabaseClient';

export interface SupabaseUploadResult {
  publicUrl: string;
  path: string;
}

export async function uploadVideoToSupabase(params: {
  file: Blob;
  fileName: string;
  contentType?: string;
  bucket?: string; // default 'videos'
  onProgress?: (progress: number) => void; // Progress callback
}): Promise<SupabaseUploadResult> {
  const client = getSupabaseClient();
  if (!client) throw new Error('Supabase is not configured');

  // Check if user is authenticated
  const { data: { user } } = await client.auth.getUser();
  if (!user) throw new Error('Authentication required');

  const bucket = params.bucket || 'videos';
  const path = `${user.id}/${Date.now()}-${params.fileName}`;

  // If progress callback is provided, use custom upload with progress tracking
  if (params.onProgress) {
    // Try the XMLHttpRequest approach first, fallback to simulated progress
    try {
      return await uploadWithProgress(client, bucket, path, params.file, params.contentType, params.onProgress);
    } catch (error) {
      console.warn('XMLHttpRequest upload failed, falling back to standard upload with simulated progress:', error);
      return await uploadWithSimulatedProgress(client, bucket, path, params.file, params.contentType, params.onProgress);
    }
  }

  // Fallback to regular upload
  const { error } = await client.storage
    .from(bucket)
    .upload(path, params.file, {
      contentType: params.contentType || 'application/octet-stream',
      upsert: false,
    });

  if (error) throw error;

  const { data } = client.storage.from(bucket).getPublicUrl(path);
  return { publicUrl: data.publicUrl, path };
}

async function uploadWithProgress(
  client: any,
  bucket: string,
  path: string,
  file: Blob,
  contentType: string | undefined,
  onProgress: (progress: number) => void
): Promise<SupabaseUploadResult> {
  return new Promise(async (resolve, reject) => {
    try {
      // Get user session for authentication
      const { data: { session } } = await client.auth.getSession();
      if (!session?.access_token) {
        reject(new Error('No valid session found'));
        return;
      }

      console.log(`Starting upload for file to path: ${path}`);
      
      const xhr = new XMLHttpRequest();
      
      // Get Supabase URL and headers
      const supabaseUrl = process.env.REACT_APP_SUPABASE_URL;
      const anonKey = process.env.REACT_APP_SUPABASE_ANON_KEY;
      
      if (!supabaseUrl || !anonKey) {
        reject(new Error('Supabase configuration missing'));
        return;
      }

      const uploadUrl = `${supabaseUrl}/storage/v1/object/${bucket}/${path}`;
      console.log(`Upload URL: ${uploadUrl}`);

      xhr.open('PUT', uploadUrl, true);
      
      // Set headers - use user's access token for authentication
      xhr.setRequestHeader('Authorization', `Bearer ${session.access_token}`);
      xhr.setRequestHeader('Content-Type', contentType || 'application/octet-stream');
      xhr.setRequestHeader('apikey', anonKey);

      // Track upload progress
      xhr.upload.addEventListener('progress', (e) => {
        if (e.lengthComputable) {
          const progress = (e.loaded / e.total) * 100;
          console.log(`Upload progress: ${progress.toFixed(1)}%`);
          onProgress(progress);
        }
      });

      xhr.onload = () => {
        console.log(`Upload completed with status: ${xhr.status}`);
        if (xhr.status >= 200 && xhr.status < 300) {
          onProgress(100);
          const { data } = client.storage.from(bucket).getPublicUrl(path);
          resolve({ publicUrl: data.publicUrl, path });
        } else {
          console.error(`Upload failed with status: ${xhr.status}`, xhr.responseText);
          reject(new Error(`Upload failed with status: ${xhr.status} - ${xhr.responseText}`));
        }
      };

      xhr.onerror = () => {
        console.error('Upload failed due to network error');
        reject(new Error('Upload failed due to network error'));
      };

      xhr.onabort = () => {
        console.error('Upload was aborted');
        reject(new Error('Upload was aborted'));
      };

      xhr.send(file);
    } catch (error) {
      reject(error);
    }
  });
}

async function uploadWithSimulatedProgress(
  client: any,
  bucket: string,
  path: string,
  file: Blob,
  contentType: string | undefined,
  onProgress: (progress: number) => void
): Promise<SupabaseUploadResult> {
  console.log('Using standard Supabase upload with simulated progress');
  
  // Simulate progress updates
  const progressInterval = setInterval(() => {
    // Simulate progress (this won't be accurate but provides feedback)
    const randomProgress = Math.min(95, Math.random() * 30 + 20); // Random between 20-95%
    onProgress(randomProgress);
  }, 500);

  try {
    // Use standard Supabase upload
    const { error } = await client.storage
      .from(bucket)
      .upload(path, file, {
        contentType: contentType || 'application/octet-stream',
        upsert: false,
      });

    clearInterval(progressInterval);

    if (error) {
      console.error('Supabase upload error:', error);
      throw error;
    }

    // Complete progress
    onProgress(100);
    
    const { data } = client.storage.from(bucket).getPublicUrl(path);
    return { publicUrl: data.publicUrl, path };
  } catch (error) {
    clearInterval(progressInterval);
    throw error;
  }
}

export type ScriptRow = Database['public']['Tables']['video_scripts']['Row'];
export type ScriptInsert = Database['public']['Tables']['video_scripts']['Insert'];
export type ScriptUpdate = Database['public']['Tables']['video_scripts']['Update'];

export async function upsertScriptRow(
  row: Omit<ScriptInsert, 'user_id'>, 
  table: keyof Database['public']['Tables'] = 'video_scripts'
): Promise<ScriptRow> {
  const client = getSupabaseClient();
  if (!client) throw new Error('Supabase is not configured');

  // Check if user is authenticated
  const { data: { user } } = await client.auth.getUser();
  if (!user) throw new Error('Authentication required');

  const insertData: Database['public']['Tables']['video_scripts']['Insert'] = {
    ...row,
    user_id: user.id,
  };

  const { data, error } = await client
    .from(table as 'video_scripts')
    .upsert(insertData, { onConflict: 'file_name' })
    .select()
    .single();

  if (error) throw error;
  return data as ScriptRow;
}

export async function getUserScripts(userId?: string): Promise<ScriptRow[]> {
  const client = getSupabaseClient();
  if (!client) throw new Error('Supabase is not configured');

  let query = client.from('video_scripts').select('*');

  if (userId) {
    query = query.eq('user_id', userId);
  } else {
    // Get current user's scripts
    const { data: { user } } = await client.auth.getUser();
    if (!user) throw new Error('Authentication required');
    query = query.eq('user_id', user.id);
  }

  const { data, error } = await query.order('created_at', { ascending: false });

  if (error) throw error;
  return data || [];
}

export async function deleteScript(fileName: string): Promise<void> {
  const client = getSupabaseClient();
  if (!client) throw new Error('Supabase is not configured');

  // Check if user is authenticated
  const { data: { user } } = await client.auth.getUser();
  if (!user) throw new Error('Authentication required');

  const { error } = await client
    .from('video_scripts')
    .delete()
    .eq('file_name', fileName)
    .eq('user_id', user.id); // Ensure user can only delete their own scripts

  if (error) throw error;
}


