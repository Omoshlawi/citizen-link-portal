import React, { useMemo } from 'react';
import { ColumnDef } from '@tanstack/react-table';
import { Link } from 'react-router-dom';
import {
  ActionIcon,
  Anchor,
  Badge,
  Checkbox,
  Menu,
  Select,
  Stack,
  Text,
  TextInput,
} from '@mantine/core';
import { modals } from '@mantine/modals';
import { showNotification } from '@mantine/notifications';
import { DashboardPageHeader, StateFullDataTable, TablerIcon } from '@/components';
import { useMyPermissions } from '@/features/admin/hooks/useRoleRecords';
import { useMemberships } from '@/features/organization-context/hooks';
import { organizationPath, parseRoles } from '@/features/organization-context/utils';
import { useTableUrlFilters } from '@/hooks/useTableUrlFilters';
import { handleApiErrors } from '@/lib/api';
import { useOrganizationCategories, useOrganizations, useOrganizationsApi } from '../hooks';
import { PublicOrganization } from '../types';
import { launchOrganizationForm } from '../utils/launchOrganizationForm';

type OrganizationMenuProps = {
  organization: PublicOrganization;
  mayEdit: boolean;
  mayClose: boolean;
};

const OrganizationMenu: React.FC<OrganizationMenuProps> = ({ organization, mayEdit, mayClose }) => {
  const { setClosed } = useOrganizationsApi();
  const { id, name, closedAt } = organization;

  const change = async (closed: boolean) => {
    try {
      await setClosed(id, closed);
      showNotification({
        title: closed ? 'Organization closed' : 'Organization reopened',
        message: name,
        color: 'green',
      });
    } catch (error) {
      showNotification({
        title: closed ? 'It was not closed' : 'It was not reopened',
        message: handleApiErrors(error).detail,
        color: 'red',
      });
    }
  };

  const confirmClose = () =>
    modals.openConfirmModal({
      title: `Close ${name}`,
      centered: true,
      children: (
        <Text size="sm">
          It comes off the public list and nothing new can be sent or brought there. Its records
          stay, and you can reopen it later. It must first give up every document it holds.
        </Text>
      ),
      labels: { confirm: 'Close it', cancel: 'Go back' },
      confirmProps: { color: 'red' },
      onConfirm: () => change(true),
    });

  if (!mayEdit && !mayClose) {
    return null;
  }

  return (
    <Menu shadow="md" width={180} position="bottom-end">
      <Menu.Target>
        <ActionIcon variant="subtle" color="gray" aria-label={`Actions for ${name}`}>
          <TablerIcon name="dots" size={16} />
        </ActionIcon>
      </Menu.Target>
      <Menu.Dropdown>
        {mayEdit && (
          <Menu.Item
            leftSection={<TablerIcon name="edit" size={14} />}
            onClick={() => launchOrganizationForm(organization)}
          >
            Edit
          </Menu.Item>
        )}
        {mayClose && closedAt && (
          <Menu.Item
            color="green"
            leftSection={<TablerIcon name="restore" size={14} />}
            onClick={() => change(false)}
          >
            Reopen
          </Menu.Item>
        )}
        {mayClose && !closedAt && (
          <Menu.Item
            color="red"
            leftSection={<TablerIcon name="ban" size={14} />}
            onClick={confirmClose}
          >
            Close
          </Menu.Item>
        )}
      </Menu.Dropdown>
    </Menu>
  );
};

/** Every place that takes in or gives out documents, for the people who oversee them. */
const OrganizationsPage: React.FC = () => {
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
  const { permissions, isLoading: permissionsLoading } = useMyPermissions();
  const { memberships } = useMemberships();
  const { categories } = useOrganizationCategories();

  const mayClose = Boolean(permissions.organization?.includes('close'));
  const categoryId = searchParams.get('categoryId');
  const showClosed = mayClose && searchParams.get('closed') === 'true';

  const { organizations, totalCount, isLoading, error } = useOrganizations(
    {
      page,
      limit: pageSize,
      search: search || undefined,
      categoryId: categoryId ?? undefined,
      includeClosed: showClosed || undefined,
    },
    !permissionsLoading
  );

  const columns = useMemo<ColumnDef<PublicOrganization>[]>(() => {
    // Details belong to the organization, so only its own owners and admins change them
    const managed = new Set(
      memberships
        .filter(({ role }) => parseRoles(role).some((slug) => ['owner', 'admin'].includes(slug)))
        .map(({ organizationId }) => organizationId)
    );
    return [
      {
        header: 'Name',
        accessorKey: 'name',
        // Only the people who belong to it have a dashboard there
        cell: ({ row: { original } }) => (
          <>
            {memberships.some(({ organizationId }) => organizationId === original.id) ? (
              <Anchor component={Link} to={organizationPath(original.slug)} size="sm">
                {original.name}
              </Anchor>
            ) : (
              original.name
            )}
            {original.parent && (
              <Text size="xs" c="dimmed">
                Branch of {original.parent.name}
              </Text>
            )}
          </>
        ),
      },
      {
        header: 'Category',
        id: 'category',
        cell: ({ row: { original } }) => (
          <Badge variant="light" size="sm">
            {original.category.name}
          </Badge>
        ),
      },
      {
        header: 'Area',
        id: 'area',
        cell: ({ row: { original } }) =>
          [original.level3, original.level2, original.level1].filter(Boolean).join(', '),
      },
      { header: 'Address', accessorKey: 'address1' },
      {
        header: 'Status',
        id: 'status',
        cell: ({ row: { original } }) => (
          <Badge size="sm" variant="light" color={original.closedAt ? 'gray' : 'civicGreen'}>
            {original.closedAt ? 'Closed' : 'Open'}
          </Badge>
        ),
      },
      {
        id: 'actions',
        header: '',
        size: 0,
        cell: ({ row: { original } }) => (
          <OrganizationMenu
            organization={original}
            mayEdit={managed.has(original.id)}
            mayClose={mayClose}
          />
        ),
      },
    ];
  }, [memberships, mayClose]);

  return (
    <Stack gap="md">
      <DashboardPageHeader
        title="Organizations"
        subTitle="Police stations, schools, shops and other places that handle documents"
        icon="building"
      />
      <StateFullDataTable
        data={organizations}
        isLoading={isLoading || permissionsLoading}
        error={error}
        columns={columns}
        nothingFoundMessage="No organizations found."
        renderActions={() => (
          <>
            <TextInput
              placeholder="Search by name or place…"
              size="xs"
              w={220}
              leftSection={<TablerIcon name="search" size={14} />}
              value={searchInput}
              onChange={(e) => setSearchInput(e.currentTarget.value)}
            />
            <Select
              size="xs"
              placeholder="Category"
              data={categories.map(({ id, name }) => ({ value: id, label: name }))}
              value={categoryId}
              onChange={(value) => setFilter('categoryId', value)}
              searchable
              clearable
              w={170}
            />
            {mayClose && (
              <Checkbox
                size="xs"
                label="Include closed"
                checked={showClosed}
                onChange={(e) => setFilter('closed', e.currentTarget.checked ? 'true' : null)}
              />
            )}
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

export default OrganizationsPage;
