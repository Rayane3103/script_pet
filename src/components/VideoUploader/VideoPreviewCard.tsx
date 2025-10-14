import React, { forwardRef } from 'react';
import type { Resolution } from './types';

interface Thumb {
  url: string;
  time: number;
}

interface Props {
  src: string;
  fileName?: string;
  duration?: number;
  sizeBytes?: number;
  resolution?: Resolution;
  thumbnail?: string;
  thumbs?: Thumb[];
  onSeek?: (time: number) => void;
  onReplace?: () => void;
  onRemove?: () => void;
}

export const VideoPreviewCard = forwardRef<HTMLVideoElement, Props>(function Card({ src, fileName, duration, sizeBytes, resolution, thumbnail, thumbs = [], onSeek, onReplace, onRemove }: Props, ref) {
  const sizeMb = sizeBytes ? (sizeBytes / 1024 / 1024).toFixed(1) + ' MB' : undefined;
  const resText = resolution ? `${resolution.width}×${resolution.height}` : undefined;

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-900/50 shadow-soft overflow-hidden">
      <div className="aspect-video bg-slate-100 dark:bg-slate-800">
        <video ref={ref} src={src} controls className="h-full w-full object-contain" />
      </div>
      <div className="p-4 sm:p-6 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate font-medium text-slate-900 dark:text-slate-100">{fileName || 'Remote video'}</p>
            <p className="text-sm text-slate-600 dark:text-slate-300">{[duration ? `${Math.round(duration)}s` : null, sizeMb, resText].filter(Boolean).join(' • ')}</p>
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={onReplace} className="rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 text-slate-700 dark:text-slate-200">Replace</button>
            <button type="button" onClick={onRemove} className="rounded-lg bg-red-600 px-3 py-2 text-white">Remove</button>
          </div>
        </div>
        {thumbnail && (
          <img src={thumbnail} alt="Thumbnail" className="h-16 w-auto rounded-md border border-slate-200 dark:border-slate-800" />
        )}
        {thumbs.length > 0 && (
          <div className="flex gap-2 overflow-x-auto">
            {thumbs.map((t, i) => (
              <button key={i} type="button" onClick={() => onSeek?.(t.time)} className="shrink-0">
                <img src={t.url} alt={`t-${i}`} className="h-14 w-auto rounded border border-slate-200 dark:border-slate-800" />
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
});


