import { Button, SimpleGrid, Stack } from '@mantine/core';
import { TablerIcon } from '@/components';
import { formatDateTime } from '@/lib/utils/helpers';
import { proofUrl } from '../hooks/useApplications';
import { OrganizationApplication } from '../types';
import { Detail } from './Detail';

/** What was sent in an application, for the applicant and the reviewer alike. */
export const ApplicationDetails = ({ application }: { application: OrganizationApplication }) => {
  const { level1, level2, level3, address1, address2 } = application;
  return (
    <Stack gap="lg" w="100%">
      <SimpleGrid cols={{ base: 1, sm: 2 }}>
        <Detail label="Name" value={application.name} />
        <Detail label="Category" value={application.category.name} />
        <Detail label="Area" value={[level3, level2, level1].filter(Boolean).join(', ')} />
        <Detail label="Address" value={[address1, address2].filter(Boolean).join(', ')} />
        <Detail label="Landmark" value={application.landmark} />
        <Detail label="Postal code" value={application.postalCode} />
        <Detail label="Phone number" value={application.phoneNumber} />
        <Detail label="Email" value={application.email} />
        <Detail label="Registration number" value={application.registrationNumber} />
        <Detail label="Applicant’s position" value={application.position} />
        <Detail label="Application number" value={application.number} />
        <Detail label="Sent" value={formatDateTime(application.createdAt)} />
      </SimpleGrid>
      <Button
        component="a"
        href={proofUrl(application.id)}
        target="_blank"
        rel="noreferrer"
        variant="light"
        w="fit-content"
        leftSection={<TablerIcon name="fileCertificate" size={16} />}
      >
        Open proof of registration
      </Button>
    </Stack>
  );
};
