import { ColumnDef } from '@tanstack/react-table';
import { Link } from 'react-router-dom';
import { Anchor, Select, Stack, Text, TextInput } from '@mantine/core';
import { DashboardPageHeader, StateFullDataTable, StatusBadge, TablerIcon } from '@/components';
import { useTableUrlFilters } from '@/hooks/useTableUrlFilters';
import { formatDate } from '@/lib/utils/helpers';
import { useApplications } from '../../hooks';
import { ReviewedApplication } from '../../types';

const STATUSES = [
  { value: 'PENDING', label: 'Waiting' },
  { value: 'APPROVED', label: 'Approved' },
  { value: 'REJECTED', label: 'Rejected' },
  { value: 'ALL', label: 'All' },
];

const columns: ColumnDef<ReviewedApplication>[] = [
  {
    header: 'Organization',
    id: 'name',
    cell: ({ row: { original } }) => (
      <>
        <Anchor component={Link} to={original.id} size="sm">
          {original.name}
        </Anchor>
        <Text size="xs" c="dimmed">
          {original.number}
        </Text>
      </>
    ),
  },
  { header: 'Category', id: 'category', accessorFn: ({ category }) => category.name },
  {
    header: 'Area',
    id: 'area',
    accessorFn: ({ level3, level2, level1 }) => [level3, level2, level1].filter(Boolean).join(', '),
  },
  {
    header: 'Applicant',
    id: 'applicant',
    cell: ({ row: { original } }) => (
      <>
        <Text size="sm">{original.applicant.name}</Text>
        <Text size="xs" c="dimmed">
          {original.position}
        </Text>
      </>
    ),
  },
  { header: 'Sent', id: 'sent', accessorFn: ({ createdAt }) => formatDate(createdAt) },
  {
    header: 'Status',
    id: 'status',
    cell: ({ row: { original } }) => <StatusBadge status={original.status} />,
  },
];

/** Institutions asking to join. Opens on those waiting, the oldest first. */
const ApplicationsPage = () => {
  const { page, pageSize, setPage, setPageSize, search, searchInput, setSearchInput, ...filters } =
    useTableUrlFilters();
  const status = filters.searchParams.get('status') ?? 'PENDING';
  const { applications, totalCount, isLoading, error } = useApplications({
    page,
    limit: pageSize,
    search: search || undefined,
    status: status === 'ALL' ? undefined : status,
  });

  return (
    <Stack gap="md">
      <DashboardPageHeader
        title="Organization Applications"
        subTitle="Institutions asking to join. Approving one creates its organization."
        icon="fileCertificate"
      />
      <StateFullDataTable
        data={applications}
        isLoading={isLoading}
        error={error}
        columns={columns}
        nothingFoundMessage={
          status === 'PENDING' ? 'No applications are waiting.' : 'No applications found.'
        }
        renderActions={() => (
          <>
            <TextInput
              placeholder="Search by name or number…"
              size="xs"
              w={220}
              leftSection={<TablerIcon name="search" size={14} />}
              value={searchInput}
              onChange={(e) => setSearchInput(e.currentTarget.value)}
            />
            <Select
              size="xs"
              aria-label="Status"
              data={STATUSES}
              value={status}
              onChange={(value) => filters.setFilter('status', value)}
              allowDeselect={false}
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

export default ApplicationsPage;
