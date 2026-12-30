import { ReactNode } from 'react';
import { Alert, Button, Center, Loader, Stack, Text } from '@mantine/core';
import { TablerIcon } from '@/components';
import { useMyPermissions } from '@/features/admin/hooks/useRoleRecords';
import { useMemberships } from '@/features/organization-context/hooks';
import { PendingInvitations } from '@/features/organizations/components';
import { authClient } from '@/lib/api';
import { hasAnyPermission, PLATFORM_STAFF } from './permissions';

/** Keeps the portal to platform staff and members of an organization; others get a way out. */
export const RequireStaffAccess = ({ children }: { children: ReactNode }) => {
  const platform = useMyPermissions();
  const membership = useMemberships();
  const isLoading = platform.isLoading || membership.isLoading;
  const error = platform.error ?? membership.error;

  if (isLoading) {
    return (
      <Center h="100vh">
        <Loader />
      </Center>
    );
  }

  if (error) {
    return (
      <Center h="100vh" p="md">
        <Alert color="red" icon={<TablerIcon name="alertCircle" size={16} />}>
          Failed to check permissions. Please try again.
        </Alert>
      </Center>
    );
  }

  if (!hasAnyPermission(platform.permissions, PLATFORM_STAFF) && !membership.memberships.length) {
    return (
      <Center h="100vh" p="md">
        <Stack align="center" gap="md" maw={420}>
          <TablerIcon name="lock" size={32} />
          <Text ta="center">
            This portal is for staff. Ask your organization's administrator to invite you.
          </Text>
          <PendingInvitations />
          <Button variant="default" onClick={() => authClient.signOut()}>
            Sign out
          </Button>
        </Stack>
      </Center>
    );
  }

  return <>{children}</>;
};
