import React from 'react';
import { Box, Table, Text } from '@mantine/core';
import { useOrganizationPermissions } from '@/features/organization-context/hooks';
import { DocumentOperation, DocumentOperationStatus } from '../types';
import { OPERATION_ACTION } from '../utils/operationLabels';
import ExpandedOperationItem from './ExpandedOperationItem';

export const ExpandedOperationItems: React.FC<{ operation: DocumentOperation }> = ({
  operation,
}) => {
  const { mayHandle } = useOrganizationPermissions();
  const action = OPERATION_ACTION[operation.operationType.code];
  const mayEdit = Boolean(action && mayHandle(action));
  const canRemove = mayEdit && operation.status === DocumentOperationStatus.DRAFT;
  const canSkip = canRemove || (mayEdit && operation.status === DocumentOperationStatus.APPROVED);

  return (
    <Box pl="xl" py="xs">
      {operation.notes && (
        <Text size="sm" mb="xs">
          {operation.notes}
        </Text>
      )}
      {operation.items.length === 0 ? (
        <Text size="sm" c="dimmed">
          No documents in this operation.
        </Text>
      ) : (
        <Table withRowBorders={false} fz="sm">
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Case No.</Table.Th>
              <Table.Th>Document type</Table.Th>
              <Table.Th>Custody change</Table.Th>
              <Table.Th>Status</Table.Th>
              {canSkip && <Table.Th style={{ width: 60 }} />}
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {operation.items.map((item) => (
              <ExpandedOperationItem
                key={item.id}
                item={item}
                operationId={operation.id}
                canRemove={canRemove}
                canSkip={canSkip}
              />
            ))}
          </Table.Tbody>
        </Table>
      )}
    </Box>
  );
};
