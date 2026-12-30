import { useMemo } from 'react';
import { ColumnDef } from '@tanstack/react-table';
import { Avatar, Group, Select, Stack, Text, TextInput } from '@mantine/core';
import { StateFullDataTable, TablerIcon } from '@/components';
import {
  useActiveOrganization,
  useOrganizationPermissions,
} from '@/features/organization-context/hooks';
import { parseRoles, roleLabel } from '@/features/organization-context/utils';
import { useTableUrlFilters } from '@/hooks/useTableUrlFilters';
import { getNameInitials } from '@/lib/utils';
import { formatDate } from '@/lib/utils/helpers';
import { RoleBadges, RowMenu } from '../../components';
import { useMembers, useMembersApi } from '../../hooks';
import { OrganizationMember } from '../../types';
import { launchChangeRole } from '../../utils/launchForms';
import { runAction } from '../../utils/runAction';

export const MembersTab = () => {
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
  const role = searchParams.get('role');
  const { membership } = useActiveOrganization();
  const { may } = useOrganizationPermissions();
  const { members, isLoading, error } = useMembers();
  const { removeMember } = useMembersApi();

  // The whole list arrives at once: one person's roles are a single text the API can't filter by
  const roles = [...new Set(members.flatMap((member) => parseRoles(member.role)))].sort();
  const term = search?.toLowerCase() ?? '';
  const matching = members.filter(
    ({ user, role: held }) =>
      `${user.name} ${user.email}`.toLowerCase().includes(term) &&
      (!role || parseRoles(held).includes(role))
  );

  const columns = useMemo<ColumnDef<OrganizationMember>[]>(() => {
    const isOwner = parseRoles(membership?.role ?? '').includes('owner');
    return [
      {
        header: 'Name',
        id: 'name',
        cell: ({
          row: {
            original: { user, userId },
          },
        }) => (
          <Group gap="sm" wrap="nowrap">
            <Avatar size={30} src={user.image} color="civicBlue" radius="xl">
              {getNameInitials(user.name)}
            </Avatar>
            <Stack gap={0}>
              <Text size="sm" fw={500}>
                {user.name}
                {userId === membership?.userId && ' (you)'}
              </Text>
              <Text size="xs" c="dimmed">
                {user.email}
              </Text>
            </Stack>
          </Group>
        ),
      },
      {
        header: 'Roles',
        id: 'role',
        cell: ({ row: { original } }) => <RoleBadges role={original.role} />,
      },
      {
        header: 'Joined',
        id: 'createdAt',
        cell: ({ row: { original } }) => formatDate(original.createdAt),
      },
      {
        id: 'actions',
        header: '',
        size: 40,
        cell: ({ row: { original } }) => {
          const { user } = original;
          // Only an owner can change or remove an owner
          const reachable = isOwner || !parseRoles(original.role).includes('owner');
          return (
            <RowMenu
              name={user.name}
              actions={[
                reachable &&
                  may('member', 'update') && {
                    label: 'Change roles',
                    icon: 'userEdit',
                    onClick: () => launchChangeRole(original),
                  },
                reachable &&
                  may('member', 'delete') &&
                  original.userId !== membership?.userId && {
                    label: 'Remove',
                    icon: 'userMinus',
                    confirm: `${user.name} can no longer work here. What they already did stays on record.`,
                    onClick: () =>
                      runAction(() => removeMember(original.id), {
                        title: 'Removed',
                        message: user.name,
                      }),
                  },
              ]}
            />
          );
        },
      },
    ];
    // The API functions only read the active organization, which `membership` stands for
  }, [membership, may]);

  return (
    <StateFullDataTable
      data={matching.slice((page - 1) * pageSize, page * pageSize)}
      isLoading={isLoading}
      error={error}
      columns={columns}
      nothingFoundMessage="Nobody matches."
      renderActions={() => (
        <>
          <TextInput
            placeholder="Search by name or email…"
            leftSection={<TablerIcon name="search" size={14} />}
            value={searchInput}
            onChange={(e) => setSearchInput(e.currentTarget.value)}
            size="xs"
            w={220}
          />
          <Select
            placeholder="Role"
            data={roles.map((slug) => ({ value: slug, label: roleLabel(slug) }))}
            value={role}
            onChange={(value) => setFilter('role', value)}
            size="xs"
            clearable
            w={150}
          />
        </>
      )}
      pagination={{
        totalCount: matching.length,
        currentPage: page,
        pageSize,
        onChange: setPage,
        onPageSizeChange: setPageSize,
      }}
    />
  );
};
