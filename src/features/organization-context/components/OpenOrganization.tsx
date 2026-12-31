import { FC, PropsWithChildren, useEffect, useRef, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { Button, Center, Loader, Stack, Text } from '@mantine/core';
import { handleApiErrors } from '@/lib/api';
import { useActiveOrganization } from '../hooks/useActiveOrganization';
import { useMemberships } from '../hooks/useMemberships';
import { organizationPath } from '../utils';

const Waiting = () => (
  <Center h="100vh">
    <Loader size="sm" />
  </Center>
);

const Stopped: FC<PropsWithChildren<{ text: string }>> = ({ text, children }) => (
  <Center h="100vh" p="md">
    <Stack align="center" gap="md" maw={420}>
      <Text ta="center">{text}</Text>
      {children}
      <Button component={Link} to="/start" variant="default">
        Go to my dashboard
      </Button>
    </Stack>
  </Center>
);

/**
 * Opens the organization named in the link before showing its dashboard. The API works with one
 * organization per sign-in, so nothing here may load until the session is in this one.
 */
const OpenOrganization: FC<PropsWithChildren> = ({ children }) => {
  const { slug = '' } = useParams<{ slug: string }>();
  const { memberships, isLoading, isValidating } = useMemberships();
  const {
    organizationId: activeId,
    isLoading: sessionLoading,
    setActive,
  } = useActiveOrganization();
  const [isOpening, setIsOpening] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);
  // Links made before the slug is known use the ID
  const membership = memberships.find(
    ({ organizationId, organization }) => organization.slug === slug || organizationId === slug
  );
  const wanted = membership?.organizationId;
  const isOpen = Boolean(wanted) && wanted === activeId;
  const opened = useRef<string | null>(null);

  const open = async (organizationId: string) => {
    opened.current = organizationId;
    setIsOpening(true);
    setFailure(null);
    try {
      await setActive(organizationId);
    } catch (error) {
      setFailure(handleApiErrors(error).detail ?? 'Could not open the organization');
    } finally {
      setIsOpening(false);
    }
  };

  useEffect(() => {
    if (sessionLoading || !wanted) {
      return;
    }
    if (isOpen) {
      opened.current = wanted;
    } else if (opened.current !== wanted) {
      // Only once: if another tab opens a different one, the two would keep switching each other
      open(wanted);
    }
  }, [wanted, isOpen, sessionLoading]);

  if (membership && slug !== membership.organization.slug) {
    return <Navigate to={organizationPath(membership.organization.slug)} replace />;
  }
  if (isOpen) {
    return <>{children}</>;
  }
  if (!membership) {
    return isLoading || isValidating ? (
      <Waiting />
    ) : (
      <Stopped text="There is no organization of yours at this address." />
    );
  }
  if (failure) {
    return <Stopped text={failure} />;
  }
  if (!isOpening && !sessionLoading && opened.current === wanted) {
    const { name } = membership.organization;
    return (
      <Stopped
        text={`You opened a different organization in another tab, so ${name} is paused here.`}
      >
        <Button onClick={() => open(membership.organizationId)}>Continue with {name}</Button>
      </Stopped>
    );
  }
  return <Waiting />;
};

export default OpenOrganization;
