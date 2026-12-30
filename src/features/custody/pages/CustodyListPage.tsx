import { Outlet } from 'react-router-dom';
import { Stack } from '@mantine/core';
import { DashboardPageHeader, RouteTab, RouteTabs } from '@/components';
import { useActiveOrganization } from '@/features/organization-context/hooks';
import { NewOperationMenu } from '../components';

const TABS: RouteTab[] = [
  { value: '', label: 'Documents here', icon: 'files' },
  { value: 'operations', label: 'Operations', icon: 'arrowsExchange' },
];

/** Layout route for the active organization's documents and the operations that move them. */
const CustodyListPage = () => {
  const { organization } = useActiveOrganization();
  return (
    <Stack gap="md">
      <DashboardPageHeader
        title="Custody"
        subTitle={`Documents held by ${organization?.name ?? 'your organization'}`}
        icon="buildingWarehouse"
        traiiling={<NewOperationMenu />}
      />
      <RouteTabs basePath="/dashboard/custody" tabs={TABS} />
      <Outlet />
    </Stack>
  );
};

export default CustodyListPage;
