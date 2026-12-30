import { useActiveOrganization } from '@/features/organization-context/hooks';
import { apiFetch, mutate } from '@/lib/api';

type RoleInput = { role: string; description: string; permission: Record<string, string[]> };

/** Changing a role can change what the person looking may do, so their access reloads too. */
const refresh = () => {
  mutate('/auth/organization');
  mutate('/extended/auth');
};

/** Everything that changes who works in the active organization and what they may do. */
export const useMembersApi = () => {
  const { organizationId } = useActiveOrganization();

  const post = async (route: string, data: object) => {
    const response = await apiFetch<any>(`/auth/organization/${route}`, {
      method: 'POST',
      data: { organizationId, ...data },
    });
    refresh();
    return response.data;
  };

  return {
    invite: (email: string, role: string[], teamId: string[]) =>
      post('invite-member', { email, role, ...(teamId.length ? { teamId } : {}) }),
    /** Sends the same invitation again and restarts its time limit. */
    resendInvitation: (email: string, role: string[]) =>
      post('invite-member', { email, role, resend: true }),
    cancelInvitation: (invitationId: string) => post('cancel-invitation', { invitationId }),

    changeRole: (memberId: string, role: string[]) =>
      post('update-member-role', { memberId, role }),
    removeMember: (memberIdOrEmail: string) => post('remove-member', { memberIdOrEmail }),

    createRole: (role: RoleInput) =>
      post('create-role', {
        role: role.role,
        permission: role.permission,
        additionalFields: { description: role.description },
      }),
    updateRole: (roleId: string, { description, permission }: RoleInput) =>
      post('update-role', { roleId, data: { description, permission } }),
    deleteRole: (roleId: string) => post('delete-role', { roleId }),

    createDesk: async (name: string): Promise<string> => (await post('create-team', { name })).id,
    renameDesk: (teamId: string, name: string) => post('update-team', { teamId, data: { name } }),
    deleteDesk: (teamId: string) => post('remove-team', { teamId }),
    addToDesk: (teamId: string, userId: string) => post('add-team-member', { teamId, userId }),
    removeFromDesk: (teamId: string, userId: string) =>
      post('remove-team-member', { teamId, userId }),
  };
};
