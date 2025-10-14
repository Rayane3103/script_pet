import React, { useCallback, useRef, useState } from 'react';

interface Props {
  onFiles: (files: File[]) => void;
  accept: string;
  disabled?: boolean;
  multiple?: boolean;
}

export function DragDropZone({ onFiles, accept, disabled, multiple = true }: Props) {
  const [isOver, setIsOver] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    if (disabled) return;
    setIsOver(false);
    const files = Array.from(e.dataTransfer.files);
    if (!files.length) return;
    onFiles(multiple ? files : files.slice(0, 1));
  }, [onFiles, disabled, multiple]);

  const onChoose = useCallback(() => {
    if (disabled) return;
    inputRef.current?.click();
  }, [disabled]);

  return (
    <div
      role="button"
      aria-label="Upload video"
      tabIndex={0}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') onChoose(); }}
      onDragOver={(e) => { e.preventDefault(); setIsOver(true); }}
      onDragLeave={() => setIsOver(false)}
      onDrop={onDrop}
      className={`group relative rounded-xl border-2 border-dashed p-8 text-center cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-brand shadow-soft transition-colors ${isOver ? 'border-brand bg-brand/5' : 'border-slate-300 dark:border-slate-700 bg-white/60 dark:bg-slate-900/40'}`}
    >
      <div className="mx-auto h-12 w-12 rounded-full bg-brand/10 text-brand flex items-center justify-center">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M12 16V7m0 0l-4 4m4-4l4 4" strokeWidth="2" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round"/></svg>
      </div>
      <p className="mt-4 font-medium text-slate-900 dark:text-slate-100">Drop your videos here or click to choose files</p>
      <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">Formats: MP4, MOV, WEBM — Max 500MB</p>
      <button type="button" onClick={onChoose} className="mt-4 inline-flex items-center rounded-lg bg-brand px-4 py-2 text-white shadow-soft hover:bg-brand-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-brand">
        Choose files
      </button>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="hidden"
        multiple={multiple}
        onChange={(e) => { const files = e.target.files ? Array.from(e.target.files) : []; if (files.length) onFiles(multiple ? files : files.slice(0, 1)); }}
      />
    </div>
  );
}


