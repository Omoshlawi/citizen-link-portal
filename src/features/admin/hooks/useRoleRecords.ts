import { APIFetchResponse, authClient, constructUrl, useApi } from '@/lib/api';
import { EffectivePermissions, Resource, RoleRecord } from '../types';

// ─── Roles (read-only, defined in the backend's auth.acl.ts) ────────────────────────────────────────────────────────────────────

export const useRoleRecords = (filters: Record<string, any> = {}) => {
  const url = constructUrl('/roles', filters);
  const { data, error, isLoading, mutate } =
    useApi<APIFetchResponse<{ results: RoleRecord[]; totalCount: number }>>(url);

  return {
    roles: data?.data?.results ?? [],
    totalCount: data?.data?.totalCount ?? 0,
    error,
    isLoading,
    mutate,
  };
};

// ─── Resources (read-only, defined in the backend's auth.acl.ts) ──────────────

export const useResources = (filters: Record<string, any> = {}) => {
  const url = constructUrl('/roles/resources', filters);
  const { data, error, isLoading, mutate } =
    useApi<APIFetchResponse<{ results: Resource[]; totalCount: number }>>(url);

  return {
    resources: data?.data?.results ?? [],
    totalCount: data?.data?.totalCount ?? 0,
    error,
    isLoading,
    mutate,
  };
};

// ─── Effective permissions (real-time display) ────────────────────────────────

export const useMyPermissions = () => {
  // Keyed by user so a sign-out/sign-in or impersonation never reuses another user's cache entry.
  const { data: session, isPending } = authClient.useSession();
  const userId = session?.user?.id;
  const { data, error, isLoading } = useApi<
    APIFetchResponse<{ permissions: EffectivePermissions }>
  >(userId ? constructUrl('/roles/my-permissions', { user: userId }) : null);
  return {
    permissions: data?.data?.permissions ?? {},
    error,
    isLoading: isPending || isLoading,
  };
};
