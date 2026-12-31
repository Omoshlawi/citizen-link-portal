import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Alert, Anchor, Button, List, Loader, Stack, Text, ThemeIcon, Title } from '@mantine/core';
import { ErrorState, TablerIcon, TablerIconName } from '@/components';
import { authClient } from '@/lib/api';
import { ApplicationDetails } from '../../components';
import ApplicationForm from '../../forms/ApplicationForm';
import { useMyLatestApplication } from '../../hooks';
import { OrganizationApplication } from '../../types';

const PATH = '/register-organization';

const Heading = ({
  icon,
  color = 'civicBlue',
  title,
  text,
}: {
  icon: TablerIconName;
  color?: string;
  title: string;
  text: string;
}) => (
  <Stack gap="xs" align="center">
    <ThemeIcon size={64} variant="light" color={color}>
      <TablerIcon name={icon} size={32} stroke={1.5} />
    </ThemeIcon>
    <Title order={2} ta="center">
      {title}
    </Title>
    <Text size="sm" c="dimmed" ta="center" maw={440}>
      {text}
    </Text>
  </Stack>
);

const Introduction = () => (
  <>
    <Heading
      icon="building"
      title="Register your organization"
      text="Schools, police stations, shops and other places can receive found documents and give them back to their owners."
    />
    <List size="sm" spacing="xs">
      <List.Item>Create an account, or sign in to the one you use in the app.</List.Item>
      <List.Item>
        Tell us about your organization and attach proof of registration: a certificate of
        incorporation, a business registration certificate, or an official letter.
      </List.Item>
      <List.Item>We check it and email you. Then you can invite your colleagues.</List.Item>
    </List>
    <Stack gap="xs" w="100%">
      <Button component={Link} to={`${PATH}/sign-up`}>
        Create an account
      </Button>
      <Button
        component={Link}
        to={`/login?callbackUrl=${encodeURIComponent(PATH)}`}
        variant="default"
      >
        Sign in
      </Button>
    </Stack>
    <Text size="xs" c="dimmed" ta="center">
      Does your organization already use this? Ask its administrator to invite you instead.
    </Text>
  </>
);

const Waiting = ({ application }: { application: OrganizationApplication }) => (
  <>
    <Heading
      icon="clock"
      title="We are checking your application"
      text="We will email you once it is decided. There is nothing else to do for now."
    />
    <ApplicationDetails application={application} />
  </>
);

const Approved = ({
  application,
  onAnother,
}: {
  application: OrganizationApplication;
  onAnother: () => void;
}) => (
  <>
    <Heading
      icon="circleCheck"
      color="civicGreen"
      title={`${application.name} is approved`}
      text="You are its owner. Its other locations don’t need an application: add them as branches."
    />
    <Button component={Link} to="/start">
      Open the portal
    </Button>
    <Button variant="subtle" onClick={onAnother}>
      Register a different organization
    </Button>
  </>
);

const Apply = ({ rejected }: { rejected?: OrganizationApplication }) => (
  <>
    <Heading
      icon="building"
      title="Register your organization"
      text="Register the main one first. You can add its other locations as branches afterwards."
    />
    {rejected && (
      <Alert color="red" title={`${rejected.name} was not approved`} w="100%">
        {rejected.rejectionReason}
      </Alert>
    )}
    <ApplicationForm key={rejected?.id} previous={rejected} />
  </>
);

/** Where an institution asks to join, and later sees what became of it. */
const RegisterOrganizationPage = () => {
  const { data: session, isPending } = authClient.useSession();
  const { application, isLoading, error } = useMyLatestApplication(Boolean(session));
  const [another, setAnother] = useState(false);

  const content = () => {
    if (isPending || isLoading) {
      return <Loader size="sm" />;
    }
    if (!session) {
      return <Introduction />;
    }
    if (error) {
      return <ErrorState error={error} />;
    }
    if (application?.status === 'PENDING') {
      return <Waiting application={application} />;
    }
    if (application?.status === 'APPROVED' && !another) {
      return <Approved application={application} onAnother={() => setAnother(true)} />;
    }
    return <Apply rejected={application?.status === 'REJECTED' ? application : undefined} />;
  };

  return (
    <Stack gap="lg" align="center" py="xl">
      {content()}
      {session && (
        <Text size="xs" c="dimmed" ta="center">
          Signed in as {session.user.email}.{' '}
          <Anchor component="button" type="button" inherit onClick={() => authClient.signOut()}>
            Use another account
          </Anchor>
        </Text>
      )}
    </Stack>
  );
};

export default RegisterOrganizationPage;
