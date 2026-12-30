import { FC, PropsWithChildren, useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { Center, Loader } from '@mantine/core';
import { useMyPermissions } from '@/features/admin/hooks/useRoleRecords';
import { hasAnyPermission, PLATFORM_STAFF } from '@/features/dashboard/navigation/permissions';
import { useActiveOrganization } from '../hooks/useActiveOrganization';
import { useMemberships } from '../hooks/useMemberships';
import { usePreferredOrganization } from '../hooks/usePreferredOrganization';

/**
 * Puts the session in an organization before the dashboard opens: the remembered one, or the only
 * one they belong to, otherwise they choose. People who run the platform work without one.
 */
const OrganizationContextRequired: FC<PropsWithChildren> = ({ children }) => {
  const { permissions, isLoading: permissionsLoading } = useMyPermissions();
  const { memberships, isLoading: membershipsLoading } = useMemberships();
  const { preferredOrganizationId, isLoading: preferenceLoading } = usePreferredOrganization();
  const { organizationId, setActive, isLoading: organizationLoading } = useActiveOrganization();
  const { pathname, search } = useLocation();
  const [failed, setFailed] = useState(false);

  const isLoading =
    permissionsLoading || membershipsLoading || preferenceLoading || organizationLoading;
  const obvious =
    memberships.find((m) => m.organizationId === preferredOrganizationId) ??
    (memberships.length === 1 ? memberships[0] : undefined);
  const toOpen = !isLoading && !organizationId && !failed ? obvious?.organizationId : undefined;

  useEffect(() => {
    if (toOpen) {
      setActive(toOpen).catch(() => setFailed(true));
    }
  }, [toOpen, setActive]);

  if (organizationId) {
    return <>{children}</>;
  }
  if (isLoading || toOpen) {
    return (
      <Center h="100vh">
        <Loader size="sm" />
      </Center>
    );
  }
  if (hasAnyPermission(permissions, PLATFORM_STAFF)) {
    return <>{children}</>;
  }
  return (
    <Navigate
      replace
      to={`/select-organization?callBackUrl=${encodeURIComponent(`${pathname}${search}`)}`}
    />
  );
};

export default OrganizationContextRequired;
