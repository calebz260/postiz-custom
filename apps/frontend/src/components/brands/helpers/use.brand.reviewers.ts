'use client';

import { useFetch } from '@gitroom/helpers/utils/custom.fetch';
import { useCallback } from 'react';
import useSWR from 'swr';

export const useBrandReviewers = (brandId?: string) => {
  const fetch = useFetch();

  const load = useCallback(async (path: string) => {
    return (await fetch(path)).json();
  }, []);

  return useSWR(
    brandId ? `/brands/${brandId}/reviewers` : null,
    load,
    {
      revalidateOnFocus: false,
      revalidateOnReconnect: false,
      revalidateIfStale: false,
      fallbackData: [],
    }
  );
};
