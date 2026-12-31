import { useCallback } from 'react';
import { useMatch } from 'react-router-dom';
import { useMyPermissions } from '@/features/admin/hooks/useRoleRecords';
import { useOrganizationPermissions } from '@/features/organization-context/hooks/useOrganizationPermissions';

/**
 * Which of the two dashboards the page is in: the platform's, or one organization's. Pages used by
 * both build their links with `to`, so a link never jumps from one dashboard to the other.
 */
export const useDashboard = () => {
  const slug = useMatch('/organization/:slug/*')?.params.slug;
  const base = slug ? `/organization/${slug}` : '/dashboard';
  const to = useCallback((path = '') => (path ? `${base}/${path}` : base), [base]);
  return { inOrganization: Boolean(slug), to };
};

/**
 * What the person may do in the dashboard they are in: by their role in the organization, or by
 * their platform role. For showing things only; the API decides.
 */
export const useDashboardPermissions = () => {
  const { inOrganization } = useDashboard();
  const platform = useMyPermissions();
  const organization = useOrganizationPermissions();
  const { permissions, isLoading, error } = inOrganization ? organization : platform;
  const may = (resource: string, action: string) =>
    Boolean(permissions[resource]?.includes(action));
  return { permissions, may, isLoading, error };
};
