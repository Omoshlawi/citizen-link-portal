import { useMemo } from 'react';
import { ColumnDef } from '@tanstack/react-table';
import { ActionIcon, Badge, Select, Stack, Text, TextInput } from '@mantine/core';
import { StateFullDataTable, TablerIcon } from '@/components';
import { useTableUrlFilters } from '@/hooks/useTableUrlFilters';
import { formatDate } from '@/lib/utils/helpers';
import {
  DocumentOperationStatusBadge,
  ExpandedOperationItems,
  OperationActionsMenu,
} from '../components';
import { useDocumentOperations, useDocumentOperationTypes } from '../hooks/useCustody';
import { DocumentOperation, DocumentOperationStatus } from '../types';

const STATUS_OPTIONS = [
  { label: 'Draft', value: DocumentOperationStatus.DRAFT },
  { label: 'Pending approval', value: DocumentOperationStatus.SUBMITTED },
  { label: 'Approved', value: DocumentOperationStatus.APPROVED },
  { label: 'Completed', value: DocumentOperationStatus.COMPLETED },
  { label: 'Cancelled', value: DocumentOperationStatus.CANCELLED },
];

/** Operations of the active organization, and completed ones that involve it. */
export const OperationsTab = () => {
  const {
    page,
    pageSize,
    search,
    searchInput,
    setSearchInput,
    status,
    setStatus,
    searchParams,
    setFilter,
    setPage,
    setPageSize,
  } = useTableUrlFilters();
  const operationTypeId = searchParams.get('operationTypeId');
  const { operationTypes } = useDocumentOperationTypes({ limit: 50 });

  const { operations, totalCount, isLoading, error } = useDocumentOperations({
    page,
    limit: pageSize,
    search: search || undefined,
    status: status ?? undefined,
    operationTypeId: operationTypeId ?? undefined,
  });

  const columns = useMemo<ColumnDef<DocumentOperation>[]>(
    () => [
      {
        id: 'expand',
        size: 36,
        cell: ({ row }) => (
          <ActionIcon
            variant="subtle"
            color="gray"
            size="sm"
            onClick={() => row.toggleExpanded()}
            aria-label="Show documents"
          >
            <TablerIcon name={row.getIsExpanded() ? 'chevronUp' : 'chevronDown'} size={14} />
          </ActionIcon>
        ),
      },
      {
        header: 'Operation',
        accessorKey: 'operationNumber',
        cell: ({ row: { original } }) => (
          <Stack gap={0}>
            <Text size="sm" fw={500}>
              {original.operationType.name}
            </Text>
            <Text size="xs" c="dimmed" ff="monospace">
              {original.operationNumber}
            </Text>
          </Stack>
        ),
      },
      {
        header: 'Status',
        id: 'status',
        cell: ({ row: { original } }) => <DocumentOperationStatusBadge status={original.status} />,
      },
      {
        header: 'By',
        id: 'organization',
        cell: ({ row: { original } }) => (
          <Stack gap={0}>
            <Text size="sm">{original.organization?.name ?? '—'}</Text>
            <Text size="xs" c="dimmed">
              {original.responsiblePerson?.name ?? original.createdBy.name}
            </Text>
          </Stack>
        ),
      },
      {
        header: 'Other organization',
        id: 'counterpart',
        cell: ({ row: { original } }) => original.counterpartOrganization?.name ?? '—',
      },
      {
        header: 'Documents',
        id: 'itemCount',
        cell: ({ row: { original } }) => (
          <Badge variant="light" size="sm" color="civicBlue">
            {original.items.length}
          </Badge>
        ),
      },
      {
        header: 'Date',
        accessorKey: 'createdAt',
        cell: ({ row: { original } }) => formatDate(original.createdAt),
      },
      {
        id: 'actions',
        size: 40,
        cell: ({ row: { original } }) => <OperationActionsMenu operation={original} />,
      },
    ],
    []
  );

  return (
    <StateFullDataTable
      data={operations}
      isLoading={isLoading}
      error={error}
      columns={columns}
      nothingFoundMessage="No operations yet."
      renderExpandedRow={(row) => <ExpandedOperationItems operation={row.original} />}
      renderActions={() => (
        <>
          <TextInput
            placeholder="Operation or case number…"
            leftSection={<TablerIcon name="search" size={14} />}
            value={searchInput}
            onChange={(e) => setSearchInput(e.currentTarget.value)}
            size="xs"
            w={200}
          />
          <Select
            placeholder="Status"
            data={STATUS_OPTIONS}
            value={status}
            onChange={setStatus}
            size="xs"
            clearable
            w={160}
          />
          <Select
            placeholder="Operation"
            data={operationTypes.map(({ id, name }) => ({ value: id, label: name }))}
            value={operationTypeId}
            onChange={(value) => setFilter('operationTypeId', value)}
            size="xs"
            clearable
            searchable
            w={180}
          />
        </>
      )}
      pagination={{
        totalCount,
        currentPage: page,
        pageSize,
        onChange: setPage,
        onPageSizeChange: setPageSize,
      }}
    />
  );
};
