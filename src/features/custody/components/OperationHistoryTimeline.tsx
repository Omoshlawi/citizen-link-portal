import React from 'react';
import { Group, Stack, Text, Timeline } from '@mantine/core';
import { TablerIcon } from '@/components';
import { formatDateTime } from '@/lib/utils/helpers';
import { CustodyHistoryEntry, DocumentOperationTypeCode } from '../types';
import { CustodyStatusBadge } from './CustodyStatusBadge';
import { getOperationIcon } from './operationIcons';

/** Which organizations a step involved, in the direction the document went. */
const placesLabel = ({
  operationType,
  organization,
  counterpartOrganization,
}: CustodyHistoryEntry) => {
  const here = organization?.name ?? '—';
  if (!counterpartOrganization) {
    return here;
  }
  const other = counterpartOrganization.name;
  switch (operationType.code) {
    case DocumentOperationTypeCode.REQUISITION:
      return `${here} asked ${other}`;
    case DocumentOperationTypeCode.TRANSFER_IN:
      return `${other} → ${here}`;
    default:
      return `${here} → ${other}`;
  }
};

export const OperationHistoryTimeline: React.FC<{ operations: CustodyHistoryEntry[] }> = ({
  operations,
}) => {
  if (operations.length === 0) {
    return (
      <Text size="sm" c="dimmed" ta="center" py="xl">
        No operations recorded yet.
      </Text>
    );
  }

  return (
    <Timeline active={operations.length - 1} bulletSize={28} lineWidth={2}>
      {operations.map((operation) => {
        const [item] = operation.items;
        return (
          <Timeline.Item
            key={operation.id}
            bullet={<TablerIcon name={getOperationIcon(operation.operationType.code)} size={14} />}
            title={
              <Group gap="xs" wrap="nowrap">
                <Text size="sm" fw={600}>
                  {operation.operationType.name}
                </Text>
                <Text size="xs" c="dimmed">
                  {operation.operationNumber}
                </Text>
              </Group>
            }
          >
            <Stack gap={4} mt={4}>
              {item?.custodyStatusBefore && (
                <Group gap="xs">
                  <CustodyStatusBadge status={item.custodyStatusBefore} />
                  <TablerIcon name="arrowRight" size={12} />
                  <CustodyStatusBadge status={item.custodyStatusAfter ?? undefined} />
                </Group>
              )}
              <Text size="xs" c="dimmed">
                {placesLabel(operation)} ·{' '}
                {formatDateTime(operation.completedAt ?? operation.createdAt)}
              </Text>
            </Stack>
          </Timeline.Item>
        );
      })}
    </Timeline>
  );
};
