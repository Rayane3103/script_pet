import type { AllowedFormat, Resolution } from './types';

export const DEFAULT_MAX_BYTES = 500 * 1024 * 1024;
export const DEFAULT_ALLOWED: AllowedFormat[] = ['mp4', 'webm', 'mov', 'mkv'];

export function getFileExtension(name: string): string {
  const i = name.lastIndexOf('.');
  return i >= 0 ? name.slice(i + 1).toLowerCase() : '';
}

export function isAllowedFormat(name: string, allowed = DEFAULT_ALLOWED): boolean {
  const ext = getFileExtension(name);
  return allowed.includes(ext as AllowedFormat);
}

export function validateFile(file: File, maxBytes = DEFAULT_MAX_BYTES): string | null {
  if (!isAllowedFormat(file.name)) return 'Unsupported format';
  if (file.size > maxBytes) return 'File is too large';
  if (!file.type.startsWith('video/')) return 'Not a video file';
  return null;
}

export function isValidUrl(input: string): boolean {
  try {
    const u = new URL(input);
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch {
    return false;
  }
}

export async function headValidate(url: string): Promise<{ ok: boolean; contentType?: string; contentLength?: number; message?: string }>
{
  try {
    const res = await fetch('/api/videos/validate-url', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url })
    });
    const data = await res.json();
    return data;
  } catch (e) {
    return { ok: false, message: 'Network error' };
  }
}

export async function extractThumbnailFromVideo(video: HTMLVideoElement, atSeconds = 1): Promise<string> {
  return new Promise((resolve, reject) => {
    const onSeeked = () => {
      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Canvas not supported'));
        return;
      }
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL('image/jpeg', 0.8));
    };
    const cleanup = () => {
      video.removeEventListener('seeked', onSeeked);
    };
    video.addEventListener('seeked', () => {
      onSeeked();
      cleanup();
    });
    video.currentTime = Math.min(atSeconds, video.duration || atSeconds);
  });
}

export function readResolution(video: HTMLVideoElement): Resolution {
  return { width: video.videoWidth, height: video.videoHeight };
}

export async function generateFilmstrip(video: HTMLVideoElement, count = 4): Promise<{ url: string; time: number }[]> {
  const times: number[] = [];
  const duration = Math.max(1, video.duration || 1);
  for (let i = 1; i <= count; i++) {
    const t = Math.min(duration - 0.01, (duration * i) / (count + 1));
    times.push(Number.isFinite(t) ? t : 1);
  }
  const results: { url: string; time: number }[] = [];
  for (const t of times) {
    // eslint-disable-next-line no-await-in-loop
    const url = await extractThumbnailFromVideo(video, t);
    results.push({ url, time: t });
  }
  return results;
}


