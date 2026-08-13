'use client';

import { useFetch } from '@gitroom/helpers/utils/custom.fetch';
import { useCallback } from 'react';
import useSWR from 'swr';

export const useContentIdeasList = (filters: {
  brandId?: string;
  pillarId?: string;
  status?: string;
}) => {
  const fetch = useFetch();

  const load = useCallback(async (path: string) => {
    return await (await fetch(path)).json();
  }, []);

  const params = new URLSearchParams();
  if (filters.brandId) params.set('brandId', filters.brandId);
  if (filters.pillarId) params.set('pillarId', filters.pillarId);
  if (filters.status) params.set('status', filters.status);
  const query = params.toString();

  return useSWR(
    `/content-ideas${query ? `?${query}` : ''}`,
    load,
    {
      revalidateOnFocus: false,
      revalidateOnReconnect: false,
      revalidateIfStale: false,
      revalidateOnMount: true,
      refreshWhenHidden: false,
      refreshWhenOffline: false,
      fallbackData: [],
    }
  );
};
