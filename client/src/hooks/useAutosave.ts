import { useEffect, useRef, useState } from 'react';
import { ApiRequestError } from '../api/httpClient';

export type AutosaveStatus = 'idle' | 'saving' | 'saved' | 'conflict';

interface UseAutosaveOptions {
  delayMs?: number;
  onConflict?: () => void;
}

const DEFAULT_DELAY_MS = 7000; // req #10: every 5-10s, not per keystroke

// Debounces `value` and calls `save` a fixed delay after the last change — not on
// every keystroke. On a 409 (another edit already moved the version on), it stops
// and lets the caller reload the latest version instead of guessing how to merge.
export function useAutosave<T>(value: T, save: (value: T) => Promise<void>, options: UseAutosaveOptions = {}) {
  const { delayMs = DEFAULT_DELAY_MS, onConflict } = options;
  const [status, setStatus] = useState<AutosaveStatus>('idle');
  const lastSavedSnapshot = useRef(JSON.stringify(value));
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    const snapshot = JSON.stringify(value);
    if (snapshot === lastSavedSnapshot.current) return;

    clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(async () => {
      setStatus('saving');
      try {
        await save(value);
        lastSavedSnapshot.current = snapshot;
        setStatus('saved');
      } catch (err) {
        if (err instanceof ApiRequestError && err.status === 409) {
          setStatus('conflict');
          onConflict?.();
          return;
        }
        setStatus('idle');
        throw err;
      }
    }, delayMs);

    return () => clearTimeout(timeoutRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(value)]);

  return status;
}
