import { ResumeData } from './types';

export type AutosaveStatus = 'saved' | 'saving' | 'error';

export const AUTOSAVE_DEBOUNCE_MS = 1200;
export const AUTOSAVE_INTERVAL_MS = 5000;

export interface AutosaveControllerOptions {
  debounceMs?: number;
  intervalMs?: number;
  persist: (data: ResumeData) => { ok: boolean; error?: string };
  onStatusChange?: (status: AutosaveStatus, error?: string | null) => void;
}

/**
 * Pure framework-agnostic autosave coordinator supporting:
 * 1. Debounced localStorage writes after rapid typing edits
 * 2. Periodic interval checkpoints so long editing sessions are always backed up
 * 3. Immediate synchronous flush on navigation, export, or pagehide/beforeunload
 */
export function createAutosaveController(options: AutosaveControllerOptions) {
  const debounceMs = options.debounceMs ?? AUTOSAVE_DEBOUNCE_MS;
  const intervalMs = options.intervalMs ?? AUTOSAVE_INTERVAL_MS;

  let dirty = false;
  let latestData: ResumeData | null = null;
  let debounceTimer: ReturnType<typeof setTimeout> | null = null;
  let intervalTimer: ReturnType<typeof setInterval> | null = null;

  const clearDebounce = () => {
    if (debounceTimer !== null) {
      clearTimeout(debounceTimer);
      debounceTimer = null;
    }
  };

  const flush = (): boolean => {
    clearDebounce();
    if (!dirty || !latestData) {
      return true;
    }
    const result = options.persist(latestData);
    if (result.ok) {
      dirty = false;
      options.onStatusChange?.('saved', null);
      return true;
    }
    options.onStatusChange?.('error', result.error || 'Could not save to localStorage.');
    return false;
  };

  const schedule = (data: ResumeData) => {
    latestData = data;
    dirty = true;
    options.onStatusChange?.('saving', null);
    clearDebounce();
    debounceTimer = setTimeout(() => {
      flush();
    }, debounceMs);
  };

  const markClean = (data: ResumeData) => {
    latestData = data;
    dirty = false;
    clearDebounce();
    options.onStatusChange?.('saved', null);
  };

  const startInterval = () => {
    if (intervalTimer !== null) return;
    intervalTimer = setInterval(() => {
      if (dirty) {
        flush();
      }
    }, intervalMs);
  };

  const dispose = () => {
    flush();
    clearDebounce();
    if (intervalTimer !== null) {
      clearInterval(intervalTimer);
      intervalTimer = null;
    }
  };

  return {
    schedule,
    flush,
    markClean,
    startInterval,
    dispose,
    isDirty: () => dirty,
  };
}

export function formatSavedTimestamp(timestampMs: number | null): string {
  if (!timestampMs) return 'Saved locally';
  const date = new Date(timestampMs);
  const hours = String(date.getHours()).padStart(2, '0');
  const mins = String(date.getMinutes()).padStart(2, '0');
  return `Saved ${hours}:${mins}`;
}
