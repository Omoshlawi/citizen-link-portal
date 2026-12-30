import { Alert, Text } from '@mantine/core';
import { TablerIcon } from '@/components';

/** Explains why a case can't be edited while its document is being handed in. */
const CaseCollectionAlert = () => (
  <Alert
    variant="light"
    color="teal"
    icon={<TablerIcon name="arrowsExchange" size={16} />}
    title="Being handed in now"
  >
    <Text size="sm">
      The finder has a handover code. The case stays locked until the place receiving the document
      confirms the code or cancels it.
    </Text>
  </Alert>
);

export default CaseCollectionAlert;
