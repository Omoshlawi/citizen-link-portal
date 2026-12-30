import { useCallback } from 'react';
import { EffectivePermissions } from '@/features/admin/types';
import { APIFetchResponse, authClient, constructUrl, useApi } from '@/lib/api';
import { useActiveOrganization } from './useActiveOrganization';

export type CustodyAction =
  | 'view'
  | 'receive'
  | 'handover'
  | 'transfer-out'
  | 'transfer-in'
  | 'request'
  | 'return'
  | 'dispose'
  | 'approve';

/** What the person's role lets them do in the active organization. For showing things only. */
export const useOrganizationPermissions = () => {
  const { data: session } = authClient.useSession();
  const { organizationId, isLoading: organizationLoading } = useActiveOrganization();
  const { data, error, isLoading } = useApi<
    APIFetchResponse<{ permissions: EffectivePermissions }>
  >(
    organizationId
      ? constructUrl('/extended/auth/organization-permissions', {
          organization: organizationId,
          user: session?.user?.id,
        })
      : null
  );
  const permissions = data?.data?.permissions ?? {};

  const mayHandle = useCallback(
    (action: CustodyAction) => Boolean(data?.data?.permissions.custody?.includes(action)),
    [data]
  );

  return { permissions, mayHandle, error, isLoading: organizationLoading || isLoading };
};
