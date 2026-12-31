import { ColumnDef } from '@tanstack/react-table';
import { Link } from 'react-router-dom';
import { Anchor } from '@mantine/core';
import { StateFullDataTable } from '@/components';
import {
  useActiveOrganization,
  useMemberships,
  useOrganizationPermissions,
} from '@/features/organization-context/hooks';
import { organizationPath } from '@/features/organization-context/utils';
import { useTableUrlFilters } from '@/hooks/useTableUrlFilters';
import { useOrganization, useOrganizations } from '../../hooks';
import { PublicOrganization } from '../../types';
import { launchBranchForm } from '../../utils/launchOrganizationForm';

/** The other locations of a main organization. Each has its own people and documents. */
export const BranchesTab = () => {
  const { organizationId } = useActiveOrganization();
  const { organization: main } = useOrganization(organizationId);
  const { memberships } = useMemberships();
  const { may } = useOrganizationPermissions();
  const { page, pageSize, setPage, setPageSize } = useTableUrlFilters();
  const { organizations, totalCount, isLoading, error } = useOrganizations(
    { parentId: organizationId, page, limit: pageSize },
    Boolean(organizationId)
  );

  const columns: ColumnDef<PublicOrganization>[] = [
    {
      header: 'Branch',
      id: 'name',
      // Belonging to the main opens nothing in a branch
      cell: ({ row: { original } }) =>
        memberships.some((membership) => membership.organizationId === original.id) ? (
          <Anchor component={Link} to={organizationPath(original.slug)} size="sm">
            {original.name}
          </Anchor>
        ) : (
          original.name
        ),
    },
    {
      header: 'Area',
      id: 'area',
      accessorFn: ({ level3, level2, level1 }) =>
        [level3, level2, level1].filter(Boolean).join(', '),
    },
    { header: 'Address', accessorKey: 'address1' },
  ];

  return (
    <StateFullDataTable
      data={organizations}
      isLoading={isLoading}
      error={error}
      columns={columns}
      onAdd={main && may('branch', 'create') ? () => launchBranchForm(main) : undefined}
      nothingFoundMessage="No branches. Add one for each other location; you become its owner and can invite its people."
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
