import { APIFetchResponse, authClient, constructUrl, PaginatedData, useApi } from '@/lib/api';
import { Membership } from '../types';

/** The organizations the signed-in person belongs to. */
export const useMemberships = () => {
  const { data: session, isPending } = authClient.useSession();
  const userId = session?.user?.id;
  const { data, error, isLoading, isValidating } = useApi<
    APIFetchResponse<PaginatedData<Membership>>
  >(
    // Keyed by user so signing in as someone else never reuses the previous list
    userId
      ? constructUrl('/extended/auth/memberships', {
          user: userId,
          limit: 100,
          v: 'custom:include(organization)',
        })
      : null
  );
  return {
    memberships: data?.data?.results ?? [],
    error,
    isValidating,
    isLoading: isPending || isLoading,
  };
};
