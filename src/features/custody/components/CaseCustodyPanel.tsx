import React from 'react';
import { Card, Group, Loader, Stack, Text, Title } from '@mantine/core';
import { FoundDocumentCase } from '@/features/cases/types';
import { usePagePermissions } from '@/features/dashboard/navigation/usePagePermissions';
import { useCustodyHistory } from '../hooks/useCustody';
import { CustodyStatusBadge } from './CustodyStatusBadge';
import { OperationHistoryTimeline } from './OperationHistoryTimeline';

/**
 * Where a found document is now. Its history belongs to the organizations that handled it, so it
 * shows only to someone working in one. Moving it starts from the custody page.
 */
export const CaseCustodyPanel: React.FC<{ foundCase: FoundDocumentCase }> = ({ foundCase }) => {
  const { canAccess } = usePagePermissions();
  const canSeeHistory = canAccess('custody');
  const { operations, isLoading, error } = useCustodyHistory(
    canSeeHistory ? foundCase.id : undefined
  );

  return (
    <Stack gap="md">
      <Card withBorder>
        <Group justify="space-between">
          <Stack gap={2}>
            <Text size="xs" c="dimmed">
              Held by
            </Text>
            <Text size="sm" fw={600}>
              {foundCase.currentOrganization?.name ?? '—'}
            </Text>
          </Stack>
          <CustodyStatusBadge status={foundCase.custodyStatus} />
        </Group>
      </Card>

      {canSeeHistory && !error && (
        <Card withBorder>
          <Stack gap="md">
            <Title order={5}>History</Title>
            {isLoading ? (
              <Loader size="sm" />
            ) : (
              <OperationHistoryTimeline operations={operations} />
            )}
          </Stack>
        </Card>
      )}
    </Stack>
  );
};
