import React from 'react';
import { Group, Paper, Stack, Text } from '@mantine/core';
import { useReceivedInvitations } from '../hooks';
import { InvitationActions } from './InvitationActions';
import { RoleBadges } from './RoleBadges';

/** Invitations waiting for the signed-in person, for when the email is not at hand. */
export const PendingInvitations: React.FC = () => {
  const { invitations } = useReceivedInvitations();
  return (
    <>
      {invitations.map((invitation) => (
        <Paper key={invitation.id} withBorder p="sm" w="100%">
          <Group justify="space-between" wrap="nowrap">
            <Stack gap={4}>
              <Text size="sm">
                <b>{invitation.organizationName}</b> invited you
              </Text>
              <RoleBadges role={invitation.role} />
            </Stack>
            <InvitationActions invitation={invitation} />
          </Group>
        </Paper>
      ))}
    </>
  );
};
