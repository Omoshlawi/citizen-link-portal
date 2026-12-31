import { Stack } from '@mantine/core';
import { DashboardPageHeader } from '@/components';
import { SemanticMatches } from '../components';

const SemanticSearchPage = () => (
  <Stack gap="md">
    <DashboardPageHeader
      title="Semantic Search"
      subTitle="Real-time similarity search from any lost or found case"
      icon="vectorTriangle"
    />
    <SemanticMatches />
  </Stack>
);

export default SemanticSearchPage;
