import { useCallback } from 'react';
import { useSWRConfig } from 'swr';
import { authClient } from '@/lib/api';
import { useMemberships } from './useMemberships';

/** Stays the same whichever organization they work in. */
const ABOUT_THE_PERSON = ['/extended/auth/memberships', '/roles/my-permissions', '/settings'];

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
      // Forget what was loaded for the previous organization, so none of it shows in this one
      await mutate(
        (key) => typeof key === 'string' && !ABOUT_THE_PERSON.some((url) => key.startsWith(url)),
        undefined
      );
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
