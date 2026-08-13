'use client';

import { useFetch } from '@gitroom/helpers/utils/custom.fetch';
import { useCallback } from 'react';
import useSWR from 'swr';

// Same org-members source the Teams settings page uses — reused here for the
// brand reviewer picker rather than adding a second way to list org members.
export const useOrgMembers = () => {
  const fetch = useFetch();

  const load = useCallback(async (path: string) => {
    return (await (await fetch(path)).json()).users;
  }, []);

  return useSWR('/settings/team', load, {
    revalidateOnFocus: false,
    revalidateOnReconnect: false,
    revalidateIfStale: false,
    fallbackData: [],
  });
};
