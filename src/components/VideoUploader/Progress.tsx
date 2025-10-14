import React from 'react';
import type { ProgressState } from './types';

interface Props {
  state: ProgressState | null;
}

export function InlineProgress({ state }: Props) {
  if (!state) return null;
  return (
    <div aria-live="polite" className="flex items-center gap-3 rounded-lg bg-slate-100 dark:bg-slate-800 p-3">
      <div className="h-2 flex-1 rounded bg-slate-300 dark:bg-slate-700 overflow-hidden">
        <div className="h-full bg-brand" style={{ width: `${state.percent}%` }} />
      </div>
      <div className="text-sm text-slate-700 dark:text-slate-200 whitespace-nowrap min-w-[140px]">{state.label} {Math.floor(state.percent)}%</div>
    </div>
  );
}


