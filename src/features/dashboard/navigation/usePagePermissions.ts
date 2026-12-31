import { useCallback } from 'react';
import { hasAnyPermission, ORGANIZATION_PAGES, PLATFORM_PAGES } from './permissions';
import { useDashboard, useDashboardPermissions } from './useDashboard';

/** Checks the pages of the dashboard the person is in. */
export const usePagePermissions = () => {
  const { inOrganization } = useDashboard();
  const { permissions, isLoading, error } = useDashboardPermissions();

  /** `true` for ungated pages even while loading; gated pages wait for the fetch. */
  const canAccess = useCallback(
    (page: string) =>
      hasAnyPermission(permissions, (inOrganization ? ORGANIZATION_PAGES : PLATFORM_PAGES)[page]),
    [permissions, inOrganization]
  );

  return { canAccess, isLoading, error };
};
