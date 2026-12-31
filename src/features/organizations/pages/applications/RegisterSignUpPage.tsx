import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { Anchor, Loader, Stack, Text, Title } from '@mantine/core';
import { authClient } from '@/lib/api';
import SignUpForm from '../../forms/SignUpForm';

const REGISTER = '/register-organization';

/** Creates the account of someone about to register an organization. */
const RegisterSignUpPage = () => {
  const { data: session, isPending } = authClient.useSession();
  const [sentTo, setSentTo] = useState<string>();
  const signInLink = (
    <Anchor component={Link} to={`/login?callbackUrl=${encodeURIComponent(REGISTER)}`} size="sm">
      Sign in instead
    </Anchor>
  );

  if (session) {
    return <Navigate to={REGISTER} replace />;
  }
  if (isPending) {
    return <Loader size="sm" />;
  }
  if (sentTo) {
    return (
      <Stack gap="md" align="center">
        <Title order={2}>Check your email</Title>
        <Text size="sm" ta="center">
          We sent a link to <b>{sentTo}</b>. Open it to confirm the address, then register your
          organization.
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
          This is your own account. You register the organization next.
        </Text>
      </Stack>
      <SignUpForm onDone={setSentTo} />
      {signInLink}
    </Stack>
  );
};

export default RegisterSignUpPage;
