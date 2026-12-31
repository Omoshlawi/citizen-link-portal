import { Stack } from '@mantine/core';
import { DashboardPageHeader } from '@/components';
import { RecordedMatchesTab } from '../components';

const MatchesPage = () => (
  <Stack gap="md">
    <DashboardPageHeader
      title="Matches"
      subTitle="Lost reports that look like the documents held here"
      icon="exchange"
    />
    <RecordedMatchesTab />
  </Stack>
);

export default MatchesPage;
