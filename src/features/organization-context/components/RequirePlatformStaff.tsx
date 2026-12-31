import { FC, PropsWithChildren } from 'react';
import { Navigate } from 'react-router-dom';
import { Center, Loader } from '@mantine/core';
import { useMyPermissions } from '@/features/admin/hooks/useRoleRecords';
import { hasAnyPermission, PLATFORM_STAFF } from '@/features/dashboard/navigation/permissions';

/** The platform dashboard is for the people who run it. Others belong in their organization's. */
const RequirePlatformStaff: FC<PropsWithChildren> = ({ children }) => {
  const { permissions, isLoading } = useMyPermissions();
  if (hasAnyPermission(permissions, PLATFORM_STAFF)) {
    return <>{children}</>;
  }
  if (isLoading) {
    return (
      <Center h="100vh">
        <Loader size="sm" />
      </Center>
    );
  }
  return <Navigate to="/start" replace />;
};

export default RequirePlatformStaff;
