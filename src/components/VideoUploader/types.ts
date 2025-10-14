export type SourceType = 'upload' | 'url';

export type AllowedFormat = 'mp4' | 'webm' | 'mov' | 'mkv';

export type UploadStatus =
  | 'idle'
  | 'validating'
  | 'preparing'
  | 'uploading'
  | 'processing'
  | 'ready'
  | 'error';

export interface Resolution {
  width: number;
  height: number;
}

export interface VideoReadyPayload {
  sourceType: SourceType;
  file?: File;
  url?: string;
  thumbnail: string;
  duration: number;
  size?: number;
  resolution: Resolution;
  filename?: string;
}

export interface ProgressState {
  percent: number;
  label: string;
}


