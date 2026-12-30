import { useCallback } from 'react';
import { useSWRConfig } from 'swr';
import { authClient } from '@/lib/api';
import { useMemberships } from './useMemberships';

/** The organization the session is working in. Null when none, or when they no longer belong. */
export const useActiveOrganization = () => {
  const { data: session, isPending, refetch } = authClient.useSession();
  const { memberships, isLoading, error } = useMemberships();
  const { mutate } = useSWRConfig();

  const activeId = session?.session?.activeOrganizationId ?? null;
  const membership = memberships.find(({ organizationId }) => organizationId === activeId) ?? null;

  const setActive = useCallback(
    async (organizationId: string) => {
      const { error: failure } = await authClient.organization.setActive({ organizationId });
      if (failure) {
        throw new Error(failure.message ?? 'Could not switch organization');
      }
      await refetch();
      // Everything on screen may belong to the previous organization
      await mutate(() => true);
    },
    [refetch, mutate]
  );

  return {
    membership,
    organization: membership?.organization ?? null,
    organizationId: membership?.organizationId ?? null,
    isLoading: isPending || isLoading,
    error,
    setActive,
  };
};
