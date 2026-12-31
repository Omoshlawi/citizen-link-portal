import { FC } from 'react';
import { Link } from 'react-router-dom';
import { ActionIcon, Anchor, Badge, Group, Table, Text } from '@mantine/core';
import { openConfirmModal } from '@mantine/modals';
import { showNotification } from '@mantine/notifications';
import { TablerIcon } from '@/components';
import { CustodyStatus } from '@/features/cases/types';
import { useDashboard } from '@/features/dashboard/navigation/useDashboard';
import { usePagePermissions } from '@/features/dashboard/navigation/usePagePermissions';
import { handleApiErrors } from '@/lib/api';
import { removeOperationItem, skipOperationItem } from '../hooks/useCustody';
import { DocumentOperationItem, DocumentOperationItemStatus } from '../types';
import { CustodyStatusBadge } from './CustodyStatusBadge';

const STATUS_COLOR: Record<DocumentOperationItemStatus, string> = {
  PENDING: 'civicBlue',
  COMPLETED: 'civicGreen',
  FAILED: 'red',
  SKIPPED: 'gray',
};

type ExpandedOperationItemProps = {
  item: DocumentOperationItem;
  operationId: string;
  canRemove: boolean;
  canSkip: boolean;
};

const ExpandedOperationItem: FC<ExpandedOperationItemProps> = ({
  item,
  operationId,
  canRemove,
  canSkip,
}) => {
  const { to } = useDashboard();
  const { canAccess } = usePagePermissions();
  const { id: caseId, caseNumber, document } = item.foundCase.case;
  const isPending = item.status === DocumentOperationItemStatus.PENDING;

  const confirm = (
    title: string,
    explain: string,
    color: string,
    run: (id: string, itemId: string) => Promise<unknown>
  ) =>
    openConfirmModal({
      title: `${title} ${caseNumber}`,
      children: <Text size="sm">{explain}</Text>,
      labels: { confirm: title, cancel: 'Go back' },
      confirmProps: { color },
      onConfirm: async () => {
        try {
          await run(operationId, item.id);
        } catch (error) {
          showNotification({
            title: 'That did not work',
            message: handleApiErrors(error).detail,
            color: 'red',
          });
        }
      },
    });

  return (
    <Table.Tr>
      <Table.Td>
        {/* Once it has left, its case is no longer this organization's to open */}
        {canAccess('cases') && item.foundCase.custodyStatus === CustodyStatus.IN_CUSTODY ? (
          <Anchor component={Link} to={to(`cases/${caseId}/custody`)} size="sm">
            {caseNumber}
          </Anchor>
        ) : (
          <Text size="sm">{caseNumber}</Text>
        )}
      </Table.Td>
      <Table.Td>
        <Text size="sm" c="dimmed">
          {document?.type.name ?? '—'}
        </Text>
      </Table.Td>
      <Table.Td>
        {item.custodyStatusBefore ? (
          <Group gap={4} wrap="nowrap">
            <CustodyStatusBadge status={item.custodyStatusBefore} />
            <TablerIcon name="arrowRight" size={12} />
            <CustodyStatusBadge status={item.custodyStatusAfter ?? undefined} />
          </Group>
        ) : (
          <Text size="xs" c="dimmed">
            —
          </Text>
        )}
      </Table.Td>
      <Table.Td>
        <Badge size="xs" variant="light" color={STATUS_COLOR[item.status]}>
          {item.status}
        </Badge>
      </Table.Td>
      {canSkip && (
        <Table.Td>
          {isPending && (
            <Group gap={2} wrap="nowrap">
              <ActionIcon
                variant="subtle"
                color="orange"
                size="xs"
                aria-label={`Skip ${caseNumber}`}
                onClick={() =>
                  confirm(
                    'Skip',
                    'It stays on the operation but is left where it is.',
                    'orange',
                    skipOperationItem
                  )
                }
              >
                <TablerIcon name="playerSkipForward" size={12} />
              </ActionIcon>
              {canRemove && (
                <ActionIcon
                  variant="subtle"
                  color="red"
                  size="xs"
                  aria-label={`Remove ${caseNumber}`}
                  onClick={() =>
                    confirm('Remove', 'It is taken off this operation.', 'red', removeOperationItem)
                  }
                >
                  <TablerIcon name="trash" size={12} />
                </ActionIcon>
              )}
            </Group>
          )}
        </Table.Td>
      )}
    </Table.Tr>
  );
};

export default ExpandedOperationItem;
