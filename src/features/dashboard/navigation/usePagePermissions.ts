import { useCallback } from 'react';
import { useMyPermissions } from '@/features/admin/hooks/useRoleRecords';
import { useOrganizationPermissions } from '@/features/organization-context/hooks';
import { hasAnyPermission, PAGE_PERMISSIONS } from './permissions';

/** Checks dashboard pages against the person's platform role and their role in the organization. */
export const usePagePermissions = () => {
  const platform = useMyPermissions();
  const organization = useOrganizationPermissions();

  /** `true` for ungated pages even while loading; gated pages wait for the fetch. */
  const canAccess = useCallback(
    (page: string) => {
      const rule = PAGE_PERMISSIONS[page];
      if (!rule) {
        return true;
      }
      return 'platform' in rule
        ? hasAnyPermission(platform.permissions, rule.platform)
        : hasAnyPermission(organization.permissions, rule.organization);
    },
    [platform.permissions, organization.permissions]
  );

  return {
    canAccess,
    isLoading: platform.isLoading || organization.isLoading,
    error: platform.error ?? organization.error,
  };
};
