import { apiFetch, APIFetchResponse, authClient, constructUrl, mutate, useApi } from '@/lib/api';

/** Saved with `isPublic: true`, or its owner could not read it back from GET /settings. */
const PREFERRED_ORGANIZATION_KEY = 'preferred.organization.id';

/** The organization to open straight after signing in. */
export const usePreferredOrganization = () => {
  const { data: session } = authClient.useSession();
  const userId = session?.user?.id;
  const { data, isLoading } = useApi<APIFetchResponse<{ results: { value: string }[] }>>(
    userId ? constructUrl('/settings', { key: PREFERRED_ORGANIZATION_KEY, user: userId }) : null
  );
  return {
    preferredOrganizationId: data?.data?.results?.[0]?.value ?? null,
    isLoading,
  };
};

export const savePreferredOrganization = async (organizationId: string) => {
  await apiFetch('/settings', {
    method: 'POST',
    data: { key: PREFERRED_ORGANIZATION_KEY, value: organizationId, isPublic: true },
  });
  mutate('/settings');
};

export const clearPreferredOrganization = async () => {
  await apiFetch('/settings', {
    method: 'DELETE',
    data: { keyOrPrefix: PREFERRED_ORGANIZATION_KEY },
  });
  mutate('/settings');
};
