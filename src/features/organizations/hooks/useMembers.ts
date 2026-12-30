import { constructUrl, useApi } from '@/lib/api';

export interface OrganizationMember {
  id: string;
  userId: string;
  role: string;
  user: { id: string; name: string; email: string };
}

/** The people who belong to an organization. Better Auth allows only its members to read them. */
export const useMembers = (organizationId?: string | null) => {
  const { data, error, isLoading } = useApi<{ data: { members: OrganizationMember[] } }>(
    organizationId
      ? constructUrl('/auth/organization/list-members', { organizationId, limit: 200 })
      : null
  );
  return { members: data?.data?.members ?? [], error, isLoading };
};
