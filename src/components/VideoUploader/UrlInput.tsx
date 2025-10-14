import React, { useState } from 'react';

interface Props {
  onValidate: (url: string) => Promise<void>;
}

export function UrlInput({ onValidate }: Props) {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await onValidate(url);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-3">
      <label htmlFor="video-url" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Video URL</label>
      <div className="flex gap-2">
        <input
          id="video-url"
          type="url"
          placeholder="Paste a public video link (MP4, WebM)"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white/70 dark:bg-slate-900/50 px-3 py-2 text-slate-900 dark:text-slate-100 outline-none focus:ring-2 focus:ring-brand"
        />
        <button type="submit" disabled={loading} className="rounded-lg bg-brand px-4 py-2 text-white shadow-soft hover:bg-brand-600 focus-visible:ring-2 focus-visible:ring-brand">
          {loading ? 'Validating…' : 'Validate'}
        </button>
      </div>
    </form>
  );
}


