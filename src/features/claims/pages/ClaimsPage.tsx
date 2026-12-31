import { ColumnDef } from '@tanstack/react-table';
import { Link } from 'react-router-dom';
import { Anchor, Select, Stack } from '@mantine/core';
import { DashboardPageHeader, StateFullDataTable, StatusBadge } from '@/components';
import { useTableUrlFilters } from '@/hooks/useTableUrlFilters';
import { formatDate } from '@/lib/utils';
import { useClaims } from '../hooks';
import { Claim, ClaimStatus } from '../types';

const STATUS_OPTIONS = [
  { label: 'Pending', value: ClaimStatus.PENDING },
  { label: 'Under Review', value: ClaimStatus.UNDER_REVIEW },
  { label: 'Verified', value: ClaimStatus.VERIFIED },
  { label: 'Rejected', value: ClaimStatus.REJECTED },
  { label: 'Disputed', value: ClaimStatus.DISPUTED },
  { label: 'Cancelled', value: ClaimStatus.CANCELLED },
];

const ClaimsPage = () => {
  const { page, pageSize, status, setStatus, setPage, setPageSize } = useTableUrlFilters();

  const claimsAsync = useClaims({
    page,
    limit: pageSize,
    ...(status && { status }),
  });

  return (
    <Stack gap="md">
      <DashboardPageHeader
        title="Claims"
        subTitle="People saying a document held here is theirs"
        icon="filterQuestion"
      />
      <StateFullDataTable
        {...claimsAsync}
        data={claimsAsync.claims}
        columns={columns}
        renderActions={() => (
          <Select
            placeholder="Status"
            data={STATUS_OPTIONS}
            value={status}
            onChange={setStatus}
            size="xs"
            clearable
            w={160}
          />
        )}
        pagination={{
          totalCount: claimsAsync.totalCount,
          currentPage: page,
          pageSize,
          onChange: setPage,
          onPageSizeChange: setPageSize,
        }}
      />
    </Stack>
  );
};

export default ClaimsPage;

const columns: ColumnDef<Claim>[] = [
  {
    header: 'Claim Ref',
    accessorKey: 'claimNumber',
    enableHiding: false,
    cell: ({ row: { original } }) => (
      <Anchor component={Link} to={original.id} size="sm">
        {original.claimNumber}
      </Anchor>
    ),
  },
  {
    header: 'Claimant',
    id: 'claimant',
    // An organization sees the name only
    cell: ({ row: { original } }) => original.user?.email ?? original.user?.name ?? '—',
  },
  {
    header: 'Match Ref',
    accessorKey: 'match.matchNumber',
    cell: ({ row: { original } }) => original.match?.matchNumber ?? '—',
  },
  {
    header: 'Security Check',
    accessorKey: 'verification.passed',
    cell: ({ row: { original } }) =>
      original.verification ? (
        <StatusBadge status={original.verification.passed ? 'VERIFIED' : 'FAILED'} />
      ) : (
        '—'
      ),
  },
  {
    header: 'Status',
    accessorKey: 'status',
    cell: ({ row: { original } }) => <StatusBadge status={original.status} />,
  },
  {
    header: 'Submitted',
    accessorKey: 'createdAt',
    cell: ({ row: { original } }) => formatDate(original.createdAt),
  },
];
