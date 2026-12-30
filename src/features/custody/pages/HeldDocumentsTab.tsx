import { useMemo } from 'react';
import { ColumnDef } from '@tanstack/react-table';
import { ActionIcon, Menu, Text, TextInput } from '@mantine/core';
import { StateFullDataTable, TablerIcon } from '@/components';
import { useTableUrlFilters } from '@/hooks/useTableUrlFilters';
import { getOperationIcon } from '../components';
import { useHeldDocuments } from '../hooks/useCustody';
import { useStartableOperations } from '../hooks/useStartableOperations';
import { CustodyDocument, DocumentOperationType, DocumentOperationTypeCode } from '../types';
import { launchOperation } from '../utils/launchOperation';

/** What can be started on a document that is already here. */
const FROM_HERE = [DocumentOperationTypeCode.TRANSFER_OUT, DocumentOperationTypeCode.DISPOSAL];

const DocumentMenu = ({
  document,
  operationTypes,
}: {
  document: CustodyDocument;
  operationTypes: DocumentOperationType[];
}) => (
  <Menu position="bottom-end" width={200}>
    <Menu.Target>
      <ActionIcon variant="subtle" size="sm" aria-label={`Actions for ${document.caseNumber}`}>
        <TablerIcon name="dots" size={14} stroke={1.5} />
      </ActionIcon>
    </Menu.Target>
    <Menu.Dropdown>
      {operationTypes.map((type) => (
        <Menu.Item
          key={type.id}
          leftSection={<TablerIcon name={getOperationIcon(type.code)} size={14} />}
          color={type.isFinalOperation ? 'red' : undefined}
          onClick={() => launchOperation(type, [document])}
        >
          {type.name}
        </Menu.Item>
      ))}
    </Menu.Dropdown>
  </Menu>
);

/** Every document the active organization holds. */
export const HeldDocumentsTab = () => {
  const { page, pageSize, search, searchInput, setSearchInput, setPage, setPageSize } =
    useTableUrlFilters();
  const { documents, totalCount, isLoading, error } = useHeldDocuments({
    page,
    limit: pageSize,
    search: search || undefined,
  });
  const { operationTypes } = useStartableOperations();

  const columns = useMemo<ColumnDef<CustodyDocument>[]>(() => {
    const startable = operationTypes.filter(({ code }) => FROM_HERE.includes(code));
    return [
      {
        header: 'Case No.',
        accessorKey: 'caseNumber',
        cell: ({ row: { original } }) => (
          <Text size="sm" fw={500}>
            {original.caseNumber}
          </Text>
        ),
      },
      {
        header: 'Document type',
        accessorKey: 'documentType',
        cell: ({ row: { original } }) => original.documentType ?? '—',
      },
      ...(startable.length
        ? [
            {
              id: 'actions',
              size: 40,
              cell: ({ row }) => (
                <DocumentMenu document={row.original} operationTypes={startable} />
              ),
            } as ColumnDef<CustodyDocument>,
          ]
        : []),
    ];
  }, [operationTypes]);

  return (
    <StateFullDataTable
      data={documents}
      isLoading={isLoading}
      error={error}
      columns={columns}
      nothingFoundMessage="No documents are held here."
      renderActions={() => (
        <TextInput
          placeholder="Search by case number…"
          leftSection={<TablerIcon name="search" size={14} />}
          value={searchInput}
          onChange={(e) => setSearchInput(e.currentTarget.value)}
          size="xs"
          w={220}
        />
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
