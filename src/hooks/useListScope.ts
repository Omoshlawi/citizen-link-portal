import { useMyPermissions } from '@/features/admin/hooks/useRoleRecords';
import { hasAnyPermission, PermissionRule } from '@/features/dashboard/navigation/permissions';

export type ListResource = 'cases' | 'claims' | 'matches' | 'exchanges' | 'invoices';

const LIST_ALL: Record<ListResource, PermissionRule> = {
  cases: { documentCase: ['list-any'] },
  claims: { claim: ['list-any'] },
  matches: { match: ['list-any'] },
  exchanges: { handover: ['list-any'] },
  invoices: { invoice: ['list-any'] },
};

/**
 * What a staff screen asks the API for. Lists return the caller's own records unless told
 * otherwise, so every portal list sends the widest scope the staff member holds. `ready` stays
 * false until permissions load, so a screen never flashes the wrong list.
 */
export const useListScope = (resource: ListResource) => {
  const { permissions, isLoading } = useMyPermissions();
  const params: { scope: 'all' | 'mine' } = {
    scope: hasAnyPermission(permissions, LIST_ALL[resource]) ? 'all' : 'mine',
  };
  return { params, ready: !isLoading };
};
