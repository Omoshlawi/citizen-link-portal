import { Link, useParams } from 'react-router-dom';
import { Anchor, Button, Loader, Stack, Text, ThemeIcon, Title } from '@mantine/core';
import { TablerIcon } from '@/components';
import { PLAY_STORE_URL } from '@/features/deep-link/hooks/useDeepLink';
import { authClient, constructUrl, useApi } from '@/lib/api';
import { formatDateTime } from '@/lib/utils/helpers';
import { InvitationActions, RoleBadges } from '../components';
import { ReceivedInvitation } from '../types';

const WRONG_ACCOUNT = 'YOU_ARE_NOT_THE_RECIPIENT_OF_THE_INVITATION';

/** Where the link in an invitation email leads. */
const AcceptInvitationPage = () => {
  const { id } = useParams<{ id: string }>();
  const { data: session, isPending } = authClient.useSession();
  const { data, error, isLoading } = useApi<{ data: ReceivedInvitation }>(
    session && id
      ? constructUrl('/auth/organization/get-invitation', { id, user: session.user.id })
      : null
  );
  const invitation = data?.data;

  const content = () => {
    if (isPending || isLoading) {
      return <Loader size="sm" />;
    }
    if (!session) {
      return (
        <>
          <Text size="sm" c="dimmed" ta="center">
            Sign in with the email address the invitation was sent to.
          </Text>
          <Button
            component={Link}
            to={`/login?callbackUrl=${encodeURIComponent(`/accept-invitation/${id}`)}`}
          >
            Sign in
          </Button>
          <Text size="sm" c="dimmed" ta="center">
            No account yet? Create one with that email in the{' '}
            <Anchor href={PLAY_STORE_URL} target="_blank" rel="noreferrer" inherit>
              Citizen Link app
            </Anchor>
            , then open this link again.
          </Text>
        </>
      );
    }
    if (invitation && !error) {
      return (
        <>
          <Text ta="center">
            Join <b>{invitation.organizationName}</b> as
          </Text>
          <RoleBadges role={invitation.role} />
          <InvitationActions invitation={invitation} />
          <Text size="xs" c="dimmed">
            Open until {formatDateTime(invitation.expiresAt)}
          </Text>
        </>
      );
    }
    if (error?.response?.data?.code === WRONG_ACCOUNT) {
      return (
        <>
          <Text size="sm" c="dimmed" ta="center">
            This invitation was sent to a different email address. You are signed in as{' '}
            {session.user.email}.
          </Text>
          <Button variant="default" onClick={() => authClient.signOut()}>
            Use another account
          </Button>
        </>
      );
    }
    return (
      <>
        <Text size="sm" c="dimmed" ta="center">
          This invitation was already used, was cancelled, or has expired. Ask whoever invited you
          to send a new one.
        </Text>
        <Button component={Link} to="/dashboard" variant="default">
          Go to the portal
        </Button>
      </>
    );
  };

  return (
    <Stack gap="lg" align="center" py="xl">
      <ThemeIcon size={64} variant="light" color="civicBlue">
        <TablerIcon name="mail" size={32} stroke={1.5} />
      </ThemeIcon>
      <Title order={2} ta="center">
        You have been invited
      </Title>
      {content()}
    </Stack>
  );
};

export default AcceptInvitationPage;
