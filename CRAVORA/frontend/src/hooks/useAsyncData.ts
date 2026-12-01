import { useCallback, useEffect, useState } from 'react';
import { normalizeApiError } from '@/services/api';
import type { ApiErrorPayload } from '@/types';

export interface AsyncDataState<T> {
  data: T | null;
  isLoading: boolean;
  error: ApiErrorPayload | null;
  refetch: () => Promise<void>;
}

export function useAsyncData<T>(
  fetcher: () => Promise<T>,
  deps: ReadonlyArray<unknown> = [],
  enabled = true
): AsyncDataState<T> {
  const [data, setData] = useState<T | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(enabled);
  const [error, setError] = useState<ApiErrorPayload | null>(null);

  const execute = useCallback(async () => {
    if (!enabled) {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const result = await fetcher();
      setData(result);
    } catch (err) {
      setData(null);
      setError(normalizeApiError(err));
    } finally {
      setIsLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, ...deps]);

  useEffect(() => {
    void execute();
  }, [execute]);

  return { data, isLoading, error, refetch: execute };
}
