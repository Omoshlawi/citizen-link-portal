import React, { useMemo } from 'react';
import { ColumnDef } from '@tanstack/react-table';
import { Badge, Checkbox, Stack, Text, TextInput } from '@mantine/core';
import { DashboardPageHeader, StateFullDataTable, TablerIcon } from '@/components';
import { useDashboardPermissions } from '@/features/dashboard/navigation/useDashboard';
import { useTableUrlFilters } from '@/hooks/useTableUrlFilters';
import { RowMenu } from '../components';
import { useOrganizationCategories, useOrganizationCategoriesApi } from '../hooks';
import { OrganizationCategory } from '../types';
import { launchCategory } from '../utils/launchForms';
import { runAction } from '../utils/runAction';

const CategoryMenu: React.FC<{ category: OrganizationCategory }> = ({ category }) => {
  const { may } = useDashboardPermissions();
  const { removeCategory, restoreCategory } = useOrganizationCategoriesApi();
  const { id, name, voided } = category;

  return (
    <RowMenu
      name={name}
      actions={[
        may('organizationCategory', 'update') && {
          label: 'Edit',
          icon: 'edit',
          onClick: () => launchCategory(category),
        },
        may('organizationCategory', 'restore') &&
          voided && {
            label: 'Restore',
            icon: 'restore',
            onClick: () =>
              runAction(() => restoreCategory(id), { title: 'Category restored', message: name }),
          },
        may('organizationCategory', 'delete') &&
          !voided && {
            label: 'Retire',
            icon: 'ban',
            confirm:
              'New organizations can no longer choose it. The ones already in it keep it, and you can restore it later.',
            onClick: () =>
              runAction(() => removeCategory(id), { title: 'Category retired', message: name }),
          },
        may('organizationCategory', 'delete') && {
          label: 'Delete',
          icon: 'trash',
          confirm:
            'It is gone for good. This only works if no organization is in it, so use it for one added by mistake.',
          onClick: () =>
            runAction(() => removeCategory(id, true), { title: 'Category deleted', message: name }),
        },
      ]}
    />
  );
};

/** The kinds of place an organization can be, such as school or police station. */
const OrganizationCategoriesPage: React.FC = () => {
  const {
    page,
    pageSize,
    setPage,
    setPageSize,
    search,
    searchInput,
    setSearchInput,
    searchParams,
    setFilter,
  } = useTableUrlFilters();
  const { may } = useDashboardPermissions();
  const showRetired = searchParams.get('retired') === 'true';

  const { categories, totalCount, isLoading, error } = useOrganizationCategories({
    page,
    limit: pageSize,
    search: search || undefined,
    includeVoided: showRetired || undefined,
    orderBy: 'name',
  });

  const columns = useMemo<ColumnDef<OrganizationCategory>[]>(
    () => [
      { header: 'Name', accessorKey: 'name' },
      {
        header: 'Code',
        accessorKey: 'code',
        cell: ({ row: { original } }) => (
          <Text size="sm" ff="monospace">
            {original.code}
          </Text>
        ),
      },
      {
        header: 'Description',
        accessorKey: 'description',
        cell: ({ row: { original } }) => original.description ?? '—',
      },
      {
        header: 'Status',
        id: 'status',
        cell: ({ row: { original } }) => (
          <Badge size="sm" variant="light" color={original.voided ? 'gray' : 'civicGreen'}>
            {original.voided ? 'Retired' : 'Active'}
          </Badge>
        ),
      },
      {
        id: 'actions',
        header: '',
        size: 0,
        cell: ({ row: { original } }) => <CategoryMenu category={original} />,
      },
    ],
    []
  );

  return (
    <Stack gap="md">
      <DashboardPageHeader
        title="Organization Categories"
        subTitle="The kinds of place an organization can be"
        icon="category"
      />
      <StateFullDataTable
        data={categories}
        isLoading={isLoading}
        error={error}
        columns={columns}
        onAdd={may('organizationCategory', 'create') ? () => launchCategory() : undefined}
        nothingFoundMessage="No categories found."
        renderActions={() => (
          <>
            <TextInput
              placeholder="Search by name or code…"
              size="xs"
              w={220}
              leftSection={<TablerIcon name="search" size={14} />}
              value={searchInput}
              onChange={(e) => setSearchInput(e.currentTarget.value)}
            />
            <Checkbox
              size="xs"
              label="Include retired"
              checked={showRetired}
              onChange={(e) => setFilter('retired', e.currentTarget.checked ? 'true' : null)}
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

export default OrganizationCategoriesPage;
