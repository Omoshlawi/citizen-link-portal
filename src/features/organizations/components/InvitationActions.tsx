import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Group } from '@mantine/core';
import { useActiveOrganization } from '@/features/organization-context/hooks';
import { apiFetch, mutate } from '@/lib/api';
import { ReceivedInvitation } from '../types';
import { runAction } from '../utils/runAction';

/** Accept or decline an invitation. Accepting opens the portal in that organization. */
export const InvitationActions: React.FC<{ invitation: ReceivedInvitation }> = ({
  invitation: { id, organizationId, organizationName },
}) => {
  const navigate = useNavigate();
  const { setActive } = useActiveOrganization();
  const [busy, setBusy] = useState<'accept' | 'reject' | null>(null);

  const answer = async (kind: 'accept' | 'reject') => {
    setBusy(kind);
    const worked = await runAction(
      async () => {
        await apiFetch(`/auth/organization/${kind}-invitation`, {
          method: 'POST',
          data: { invitationId: id },
        });
        if (kind === 'accept') {
          await setActive(organizationId);
        }
      },
      kind === 'accept'
        ? { title: 'Welcome', message: `You now work with ${organizationName}.` }
        : { title: 'Invitation declined', message: `You won’t be added to ${organizationName}.` }
    );
    setBusy(null);
    if (worked) {
      mutate('/auth/organization/list-user-invitations');
      navigate(kind === 'accept' ? '/dashboard' : '/login', { replace: true });
    }
  };

  return (
    <Group gap="xs" wrap="nowrap">
      <Button
        size="sm"
        loading={busy === 'accept'}
        disabled={busy === 'reject'}
        onClick={() => answer('accept')}
      >
        Accept
      </Button>
      <Button
        size="sm"
        variant="subtle"
        color="red"
        loading={busy === 'reject'}
        disabled={busy === 'accept'}
        onClick={() => answer('reject')}
      >
        Decline
      </Button>
    </Group>
  );
};
