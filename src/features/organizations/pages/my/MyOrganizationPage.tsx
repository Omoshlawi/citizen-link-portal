import { Outlet } from 'react-router-dom';
import { Button, Stack } from '@mantine/core';
import { DashboardPageHeader, RouteTab, RouteTabs, TablerIcon } from '@/components';
import { useDashboard } from '@/features/dashboard/navigation/useDashboard';
import {
  useActiveOrganization,
  useOrganizationPermissions,
} from '@/features/organization-context/hooks';
import { useOrganization } from '../../hooks';
import { launchInvite } from '../../utils/launchForms';

/** Layout route for running the active organization: its people, their roles and its details. */
const MyOrganizationPage = () => {
  const { organization, organizationId } = useActiveOrganization();
  const { organization: details } = useOrganization(organizationId);
  const { to } = useDashboard();
  const { may } = useOrganizationPermissions();
  const mayInvite = may('invitation', 'create');

  const tabs: (RouteTab | false)[] = [
    { value: 'members', label: 'People', icon: 'users' },
    (mayInvite || may('invitation', 'cancel')) && {
      value: 'invitations',
      label: 'Invitations',
      icon: 'mail',
    },
    may('ac', 'read') && { value: 'roles', label: 'Roles', icon: 'shield' },
    { value: 'desks', label: 'Desks', icon: 'door' },
    // A branch can't have branches of its own
    may('branch', 'create') &&
      details?.parent === null && {
        value: 'branches',
        label: 'Branches',
        icon: 'buildingCommunity',
      },
    { value: 'details', label: 'Details', icon: 'building' },
  ];

  return (
    <Stack gap="md">
      <DashboardPageHeader
        title={organization?.name ?? 'Your organization'}
        subTitle="Who works here, what they can do, and what the public sees"
        icon="building"
        traiiling={
          mayInvite && (
            <Button leftSection={<TablerIcon name="userPlus" size={14} />} onClick={launchInvite}>
              Invite someone
            </Button>
          )
        }
      />
      <RouteTabs
        basePath={to('people')}
        tabs={tabs.filter((tab): tab is RouteTab => Boolean(tab))}
      />
      <Outlet />
    </Stack>
  );
};

export default MyOrganizationPage;
