import { useMemo } from 'react';
import { ColumnDef } from '@tanstack/react-table';
import { Badge, Button, Select, Stack, Text, TextInput } from '@mantine/core';
import { DashboardPageHeader, StateFullDataTable, StatusBadge, TablerIcon } from '@/components';
import { launchWorkspace } from '@/components/Workspace';
import { WalkInForm } from '@/features/cases/forms';
import {
  useActiveOrganization,
  useOrganizationPermissions,
} from '@/features/organization-context/hooks';
import { useTableUrlFilters } from '@/hooks/useTableUrlFilters';
import { formatDateTime } from '@/lib/utils/helpers';
import { LookupCard } from '../components/LookupCard';
import { useAppointments } from '../hooks/useExchanges';
import { Appointment, EXCHANGE_METHOD_LABEL, ExchangeDirection } from '../types';

const DIRECTIONS = [
  { value: ExchangeDirection.INBOUND, label: 'Coming in' },
  { value: ExchangeDirection.OUTBOUND, label: 'Going out' },
];

/** Counter work: who is coming, finding their document, and confirming with a code. */
const HandoversPage = () => {
  const {
    page,
    pageSize,
    search,
    searchInput,
    setSearchInput,
    searchParams,
    setFilter,
    setPage,
    setPageSize,
  } = useTableUrlFilters();
  const direction = searchParams.get('direction');
  const number = searchParams.get('number');
  const { organization } = useActiveOrganization();
  const { mayHandle } = useOrganizationPermissions();

  const { appointments, totalCount, isLoading, error } = useAppointments({
    page,
    limit: pageSize,
    search: search || undefined,
    direction: direction ?? undefined,
  });

  const openNumber = (value: string | null) => setFilter('number', value);

  const openWalkIn = () => {
    const close = launchWorkspace(<WalkInForm closeWorkspace={() => close()} />, {
      title: 'Receive walk-in',
    });
  };

  const columns = useMemo<ColumnDef<Appointment>[]>(
    () => [
      {
        header: 'When',
        accessorKey: 'scheduledAt',
        cell: ({ row: { original } }) => formatDateTime(original.scheduledAt),
      },
      {
        header: 'Direction',
        id: 'direction',
        cell: ({ row: { original } }) => (
          <Badge
            size="sm"
            variant="light"
            color={original.direction === ExchangeDirection.INBOUND ? 'civicBlue' : 'teal'}
          >
            {original.direction === ExchangeDirection.INBOUND ? 'Coming in' : 'Going out'}
          </Badge>
        ),
      },
      {
        header: 'Document',
        id: 'document',
        cell: ({ row: { original } }) => (
          <Stack gap={0}>
            <Text size="sm" fw={500}>
              {original.documentType ?? 'Document'}
            </Text>
            <Text size="xs" c="dimmed" ff="monospace">
              {original.caseNumber}
            </Text>
          </Stack>
        ),
      },
      {
        header: 'How',
        id: 'method',
        cell: ({ row: { original } }) => EXCHANGE_METHOD_LABEL[original.method],
      },
      {
        header: 'Status',
        id: 'status',
        cell: ({ row: { original } }) => <StatusBadge status={original.status} />,
      },
      {
        id: 'open',
        size: 60,
        cell: ({ row: { original } }) => (
          <Button
            size="compact-sm"
            variant="light"
            onClick={() => {
              openNumber(original.exchangeNumber);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          >
            Open
          </Button>
        ),
      },
    ],
    // Setting a filter starts from the filters of the render it came from
    [searchParams]
  );

  return (
    <Stack gap="md">
      <DashboardPageHeader
        title="Handovers"
        subTitle={`Documents brought to and collected from ${organization?.name ?? 'your organization'}`}
        icon="arrowsExchange"
        traiiling={
          mayHandle('receive') && (
            <Button leftSection={<TablerIcon name="plus" size={14} />} onClick={openWalkIn}>
              Receive walk-in
            </Button>
          )
        }
      />
      {/* Remounted when a row is opened, so the box shows that number */}
      <LookupCard key={number ?? ''} number={number} onChange={openNumber} />
      <StateFullDataTable
        data={appointments}
        isLoading={isLoading}
        error={error}
        columns={columns}
        nothingFoundMessage="Nobody is due right now."
        renderActions={() => (
          <>
            <TextInput
              placeholder="Filter by number…"
              leftSection={<TablerIcon name="search" size={14} />}
              value={searchInput}
              onChange={(e) => setSearchInput(e.currentTarget.value)}
              size="xs"
              w={200}
            />
            <Select
              placeholder="Direction"
              data={DIRECTIONS}
              value={direction}
              onChange={(value) => setFilter('direction', value)}
              size="xs"
              clearable
              w={140}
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
    </Stack>
  );
};

export default HandoversPage;
