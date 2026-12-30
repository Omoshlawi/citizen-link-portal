import { useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { Anchor, Loader, Stack, Text, Title } from '@mantine/core';
import { authClient } from '@/lib/api';
import InvitationSignUpForm from '../forms/InvitationSignUpForm';
import { useInvitationPreview } from '../hooks';

/** The only place the portal creates accounts: for someone holding an open invitation. */
const InvitationSignUpPage = () => {
  const { id } = useParams<{ id: string }>();
  const { data: session, isPending } = authClient.useSession();
  const { invitation, isLoading } = useInvitationPreview(id);
  const [done, setDone] = useState(false);
  const invitationPath = `/accept-invitation/${id}`;
  const signInLink = (
    <Anchor
      component={Link}
      to={`/login?callbackUrl=${encodeURIComponent(invitationPath)}`}
      size="sm"
    >
      Sign in instead
    </Anchor>
  );

  if (session) {
    return <Navigate to={invitationPath} replace />;
  }
  if (isPending || isLoading) {
    return <Loader size="sm" />;
  }
  if (!invitation) {
    return (
      <Stack gap="md" align="center">
        <Title order={2}>This invitation is closed</Title>
        <Text size="sm" c="dimmed" ta="center">
          It was already used, was cancelled, or has expired. Ask whoever invited you to send a new
          one.
        </Text>
      </Stack>
    );
  }
  if (done) {
    return (
      <Stack gap="md" align="center">
        <Title order={2}>Check your email</Title>
        <Text size="sm" ta="center">
          We sent a link to <b>{invitation.email}</b>. Open it to confirm the address, then come
          back here to join {invitation.organizationName}.
        </Text>
        <Text size="sm" c="dimmed" ta="center">
          Nothing arrived? You may already have an account with this email.
        </Text>
        {signInLink}
      </Stack>
    );
  }
  return (
    <Stack gap="lg" align="center">
      <Stack gap={4} align="center">
        <Title order={2}>Create your account</Title>
        <Text size="sm" c="dimmed" ta="center">
          To join {invitation.organizationName}
        </Text>
      </Stack>
      <InvitationSignUpForm email={invitation.email} onDone={() => setDone(true)} />
      {signInLink}
    </Stack>
  );
};

export default InvitationSignUpPage;
