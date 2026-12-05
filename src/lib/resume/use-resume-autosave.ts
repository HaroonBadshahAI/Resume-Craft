import { useCallback, useEffect, useRef } from 'react';
import { useResumeStore } from './store';
import { saveResumeToStorage } from './storage';
import {
  AUTOSAVE_DEBOUNCE_MS,
  AUTOSAVE_INTERVAL_MS,
  AutosaveStatus,
  createAutosaveController,
} from './autosave';

export function useResumeAutosave(): {
  saveStatus: AutosaveStatus;
  lastSavedAt: number | null;
  flushSave: () => boolean;
} {
  const resume = useResumeStore((s) => s.resume);
  const hydrated = useResumeStore((s) => s.hydrated);
  const editSequence = useResumeStore((s) => s.editSequence);
  const saveStatus = useResumeStore((s) => s.saveStatus);
  const lastSavedAt = useResumeStore((s) => s.lastSavedAt);
  const setAutosaveMeta = useResumeStore((s) => s.setAutosaveMeta);

  const controllerRef = useRef<ReturnType<typeof createAutosaveController> | null>(null);
  const lastHandledSequenceRef = useRef<number>(editSequence);

  if (!controllerRef.current) {
    controllerRef.current = createAutosaveController({
      debounceMs: AUTOSAVE_DEBOUNCE_MS,
      intervalMs: AUTOSAVE_INTERVAL_MS,
      persist: (data) => saveResumeToStorage(data),
      onStatusChange: (status, warning) => {
        setAutosaveMeta(
          status,
          status === 'saved' ? Date.now() : undefined,
          warning ?? null
        );
      },
    });
  }

  useEffect(() => {
    const controller = controllerRef.current!;
    controller.startInterval();

    const handlePageHide = () => {
      controller.flush();
    };
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        controller.flush();
      }
    };

    window.addEventListener('beforeunload', handlePageHide);
    window.addEventListener('pagehide', handlePageHide);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      window.removeEventListener('beforeunload', handlePageHide);
      window.removeEventListener('pagehide', handlePageHide);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      controller.dispose();
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    if (editSequence === lastHandledSequenceRef.current) return;
    lastHandledSequenceRef.current = editSequence;

    if (saveStatus === 'saving') {
      controllerRef.current?.schedule(resume);
    } else if (saveStatus === 'saved') {
      controllerRef.current?.markClean(resume);
    }
  }, [hydrated, editSequence, saveStatus, resume]);

  const flushSave = useCallback(() => {
    return controllerRef.current ? controllerRef.current.flush() : true;
  }, []);

  return {
    saveStatus,
    lastSavedAt,
    flushSave,
  };
}
