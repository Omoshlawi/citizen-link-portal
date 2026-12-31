import React from 'react';
import { Group, Stack, Text, Timeline } from '@mantine/core';
import { TablerIcon } from '@/components';
import { formatDateTime } from '@/lib/utils/helpers';
import {
  CustodyHistoryEntry,
  DocumentOperationItemStatus,
  DocumentOperationStatus,
  DocumentOperationTypeCode,
} from '../types';
import { CustodyStatusBadge } from './CustodyStatusBadge';
import { DocumentOperationStatusBadge } from './DocumentOperationStatusBadge';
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

/** Why a completed operation left this document where it was. */
const NOT_MOVED: Partial<Record<DocumentOperationItemStatus, string>> = {
  [DocumentOperationItemStatus.SKIPPED]: 'This document was skipped',
  [DocumentOperationItemStatus.FAILED]: 'This document could not be processed',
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
        const isCompleted = operation.status === DocumentOperationStatus.COMPLETED;
        // Only then did anything happen to the document: an operation can be cancelled, or leave it out
        const applied = isCompleted && item?.status === DocumentOperationItemStatus.COMPLETED;
        return (
          <Timeline.Item
            key={operation.id}
            color={applied ? undefined : 'gray'}
            bullet={<TablerIcon name={getOperationIcon(operation.operationType.code)} size={14} />}
            title={
              <Group gap="xs" wrap="nowrap">
                <Text size="sm" fw={600}>
                  {operation.operationType.name}
                </Text>
                <Text size="xs" c="dimmed">
                  {operation.operationNumber}
                </Text>
                <DocumentOperationStatusBadge status={operation.status} />
              </Group>
            }
          >
            <Stack gap={4} mt={4}>
              {applied && item.custodyStatusBefore && (
                <Group gap="xs">
                  <CustodyStatusBadge status={item.custodyStatusBefore} />
                  <TablerIcon name="arrowRight" size={12} />
                  <CustodyStatusBadge status={item.custodyStatusAfter ?? undefined} />
                </Group>
              )}
              {isCompleted && item && NOT_MOVED[item.status] && (
                <Text size="xs">{NOT_MOVED[item.status]}</Text>
              )}
              <Text size="xs" c="dimmed">
                {placesLabel(operation)} · {!isCompleted && 'Started '}
                {formatDateTime(operation.completedAt ?? operation.createdAt)}
              </Text>
            </Stack>
          </Timeline.Item>
        );
      })}
    </Timeline>
  );
};
