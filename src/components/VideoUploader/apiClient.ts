export interface InitUploadResponse {
  uploadId: string;
  uploadUrl: string;
  chunkSize?: number;
}

export interface CompleteUploadResponse {
  videoId: string;
  publicUrl: string;
  thumbnailUrl?: string;
}

export class VideoApiClient {
  async initUpload(params: { filename: string; size: number; contentType: string }): Promise<InitUploadResponse> {
    const res = await fetch('/api/videos/upload/init', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
    if (!res.ok) throw new Error('Failed to init upload');
    return res.json();
  }

  async putToUrl(uploadUrl: string, data: Blob): Promise<void> {
    const res = await fetch(uploadUrl, { method: 'PUT', body: data });
    if (!res.ok) throw new Error('Upload failed');
  }

  async completeUpload(): Promise<CompleteUploadResponse> {
    const res = await fetch('/api/videos/upload/complete', { method: 'POST' });
    if (!res.ok) throw new Error('Failed to complete upload');
    return res.json();
  }
}


