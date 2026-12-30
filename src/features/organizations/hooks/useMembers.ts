import { useActiveOrganization } from '@/features/organization-context/hooks';
import { constructUrl, useApi } from '@/lib/api';
import {
  Desk,
  Invitation,
  InvitationPreview,
  OrganizationMember,
  OrganizationResource,
  OrganizationRole,
  ReceivedInvitation,
} from '../types';

/** Reads something of the active organization; the URL names it, so switching never mixes them. */
const useActive = <T>(path: string, enabled = true, params: object = {}) => {
  const { organizationId } = useActiveOrganization();
  return useApi<{ data: T }>(
    organizationId && enabled ? constructUrl(path, { organizationId, ...params }) : null
  );
};

/** The people who belong to the active organization. */
export const useMembers = () => {
  const { data, error, isLoading } = useActive<{ members: OrganizationMember[] }>(
    '/auth/organization/list-members',
    true,
    { limit: 500 }
  );
  return { members: data?.data?.members ?? [], error, isLoading };
};

/** Everyone invited, whatever became of it. Needs `invitation` privileges. */
export const useInvitations = () => {
  const { data, error, isLoading } = useActive<Invitation[]>('/auth/organization/list-invitations');
  return { invitations: data?.data ?? [], error, isLoading };
};

/** Every role a member can be given, built-in ones first. Needs `ac: read`. */
export const useOrganizationRoles = () => {
  const { data, error, isLoading } = useActive<OrganizationRole[]>('/auth/organization/list-roles');
  return { roles: data?.data ?? [], error, isLoading };
};

export const useDesks = (enabled = true) => {
  const { data, error, isLoading } = useActive<Desk[]>(
    '/extended/auth/organization-teams',
    enabled
  );
  return { desks: data?.data ?? [], error, isLoading };
};

export const useOrganizationResources = () => {
  const { data, isLoading } = useApi<{ data: OrganizationResource[] }>(
    '/extended/auth/organization-resources'
  );
  return { resources: data?.data ?? [], isLoading };
};

/** Invitations waiting for the signed-in person. */
export const useReceivedInvitations = () => {
  const { data, isLoading } = useApi<{ data: ReceivedInvitation[] }>(
    '/auth/organization/list-user-invitations'
  );
  return {
    invitations: (data?.data ?? []).filter(({ expiresAt }) => new Date(expiresAt) > new Date()),
    isLoading,
  };
};

/** Who an invitation is for, readable before signing in. */
export const useInvitationPreview = (id?: string) => {
  const { data, isLoading } = useApi<{ data: InvitationPreview }>(
    id ? `/extended/auth/invitations/${id}` : null
  );
  return { invitation: data?.data ?? null, isLoading };
};
