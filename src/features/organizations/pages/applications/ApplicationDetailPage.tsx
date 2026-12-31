import { useParams } from 'react-router-dom';
import { Alert, Button, Card, Group, Loader, SimpleGrid, Stack, Text } from '@mantine/core';
import { modals } from '@mantine/modals';
import { DashboardPageHeader, ErrorState, StatusBadge, TablerIcon } from '@/components';
import { authClient } from '@/lib/api';
import { formatDateTime } from '@/lib/utils/helpers';
import { ApplicationDetails, Detail } from '../../components';
import { useApplication, useApplicationsApi } from '../../hooks';
import { launchReject } from '../../utils/launchForms';
import { runAction } from '../../utils/runAction';

/** One application, for the person who decides on it. */
const ApplicationDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const { application, isLoading, error } = useApplication(id);
  const { data: session } = authClient.useSession();
  const { approve } = useApplicationsApi();

  if (isLoading) {
    return <Loader size="sm" />;
  }
  if (!application) {
    return <ErrorState error={error} />;
  }

  const { name, status, applicant, reviewedBy, reviewedAt, rejectionReason } = application;
  const isWaiting = status === 'PENDING';
  const isOwn = applicant.id === session?.user.id;

  const confirmApprove = () =>
    modals.openConfirmModal({
      title: `Approve ${name}`,
      children: (
        <Text size="sm">
          This creates the organization on the public list, makes {applicant.name} its owner, and
          emails them.
        </Text>
      ),
      labels: { confirm: 'Approve', cancel: 'Go back' },
      onConfirm: () =>
        runAction(() => approve(application.id), {
          title: 'Organization created',
          message: name,
        }),
    });

  return (
    <Stack gap="md">
      <DashboardPageHeader
        title={name}
        subTitle={application.number}
        icon="fileCertificate"
        traiiling={
          isWaiting && !isOwn ? (
            <Group gap="xs">
              <Button variant="default" onClick={() => launchReject(application)}>
                Reject
              </Button>
              <Button leftSection={<TablerIcon name="check" size={14} />} onClick={confirmApprove}>
                Approve
              </Button>
            </Group>
          ) : (
            <StatusBadge status={status} />
          )
        }
      />
      {isWaiting && isOwn && (
        <Alert color="yellow" icon={<TablerIcon name="alertCircle" size={16} />}>
          This is your own application. Someone else has to review it.
        </Alert>
      )}
      {!isWaiting && (
        <Alert
          color={status === 'APPROVED' ? 'civicGreen' : 'red'}
          title={`${status === 'APPROVED' ? 'Approved' : 'Rejected'} by ${reviewedBy?.name}${
            reviewedAt ? ` on ${formatDateTime(reviewedAt)}` : ''
          }`}
        >
          {rejectionReason}
        </Alert>
      )}
      <Card withBorder>
        <Stack gap="lg">
          <SimpleGrid cols={{ base: 1, sm: 2 }}>
            <Detail label="Applicant" value={applicant.name} />
            <Detail label="Applicant’s account email" value={applicant.email} />
          </SimpleGrid>
          <ApplicationDetails application={application} />
        </Stack>
      </Card>
    </Stack>
  );
};

export default ApplicationDetailPage;
