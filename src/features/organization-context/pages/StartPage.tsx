import { Navigate } from 'react-router-dom';
import { Center, Loader } from '@mantine/core';
import { useMyPermissions } from '@/features/admin/hooks/useRoleRecords';
import { hasAnyPermission, PLATFORM_STAFF } from '@/features/dashboard/navigation/permissions';
import { useMemberships, usePreferredOrganization } from '../hooks';
import { organizationPath } from '../utils';

/**
 * Sends someone who just signed in to where they work: the organization they asked to open every
 * time, the platform dashboard, or their only organization. Otherwise they choose.
 */
const StartPage = () => {
  const { permissions, isLoading: permissionsLoading } = useMyPermissions();
  const { memberships, isLoading: membershipsLoading } = useMemberships();
  const { preferredOrganizationId, isLoading: preferenceLoading } = usePreferredOrganization();

  if (permissionsLoading || membershipsLoading || preferenceLoading) {
    return (
      <Center h="100vh">
        <Loader size="sm" />
      </Center>
    );
  }
  const preferred = memberships.find((m) => m.organizationId === preferredOrganizationId);
  if (preferred) {
    return <Navigate to={organizationPath(preferred.organization.slug)} replace />;
  }
  if (hasAnyPermission(permissions, PLATFORM_STAFF)) {
    return <Navigate to="/dashboard" replace />;
  }
  return (
    <Navigate
      to={
        memberships.length === 1
          ? organizationPath(memberships[0].organization.slug)
          : '/select-organization'
      }
      replace
    />
  );
};

export default StartPage;
