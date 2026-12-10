import { useCallback, useEffect, useRef, useState } from 'react';
import { OfflineError, toUserMessage } from '../api/errors';

export interface ResourceState<T> {
  data: T | null;
  loading: boolean;
  error: { kind: 'error' | 'offline'; message: string } | null;
  reload(): void;
}

/** Carga un recurso con estados de carga, error y sin conexión. */
export function useResource<T>(
  load: () => Promise<T>,
  deps: unknown[],
): ResourceState<T> {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<ResourceState<T>['error']>(null);
  const [tick, setTick] = useState(0);
  const loadRef = useRef(load);
  loadRef.current = load;

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    loadRef
      .current()
      .then(result => {
        if (active) setData(result);
      })
      .catch((caught: unknown) => {
        if (active) {
          setError({
            kind: caught instanceof OfflineError ? 'offline' : 'error',
            message: toUserMessage(caught),
          });
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tick, ...deps]);

  const reload = useCallback(() => setTick(t => t + 1), []);
  return { data, loading, error, reload };
}
