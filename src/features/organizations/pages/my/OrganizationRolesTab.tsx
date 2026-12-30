import { useMemo } from 'react';
import { ColumnDef } from '@tanstack/react-table';
import { Badge, Group, Stack, Text, Tooltip } from '@mantine/core';
import { StateFullDataTable } from '@/components';
import {
  useActiveOrganization,
  useOrganizationPermissions,
} from '@/features/organization-context/hooks';
import { roleLabel } from '@/features/organization-context/utils';
import { RowMenu } from '../../components';
import { useMembersApi, useOrganizationResources, useOrganizationRoles } from '../../hooks';
import { OrganizationRole } from '../../types';
import { launchRole } from '../../utils/launchForms';
import { runAction } from '../../utils/runAction';

export const OrganizationRolesTab = () => {
  const { membership } = useActiveOrganization();
  const { may } = useOrganizationPermissions();
  const { roles, isLoading, error } = useOrganizationRoles();
  const { resources } = useOrganizationResources();
  const { deleteRole } = useMembersApi();

  const columns = useMemo<ColumnDef<OrganizationRole>[]>(
    () => [
      {
        header: 'Role',
        id: 'role',
        cell: ({ row: { original } }) => (
          <Stack gap={0}>
            <Group gap="xs">
              <Text size="sm" fw={500}>
                {roleLabel(original.role)}
              </Text>
              {original.isBuiltIn && (
                <Badge size="xs" variant="light" color="gray">
                  Built-in
                </Badge>
              )}
            </Group>
            {original.description && (
              <Text size="xs" c="dimmed" maw={420} style={{ whiteSpace: 'normal' }}>
                {original.description}
              </Text>
            )}
          </Stack>
        ),
      },
      {
        header: 'Can do',
        id: 'permission',
        cell: ({ row: { original } }) => {
          const granted = resources
            .map(({ slug, name, actions }) => ({
              name,
              actions: actions.filter((action) => original.permission[slug]?.includes(action.slug)),
            }))
            .filter(({ actions }) => actions.length > 0);
          return granted.length ? (
            <Group gap={4}>
              {granted.map(({ name, actions }) => (
                <Tooltip
                  key={name}
                  label={actions.map((action) => action.name).join(', ')}
                  multiline
                  maw={320}
                  withArrow
                >
                  <Badge size="sm" variant="light">
                    {name}
                  </Badge>
                </Tooltip>
              ))}
            </Group>
          ) : (
            <Text size="sm" c="dimmed">
              Nothing yet
            </Text>
          );
        },
      },
      {
        id: 'actions',
        header: '',
        size: 40,
        cell: ({ row: { original } }) =>
          !original.isBuiltIn && (
            <RowMenu
              name={roleLabel(original.role)}
              actions={[
                may('ac', 'update') && {
                  label: 'Edit',
                  icon: 'edit',
                  onClick: () => launchRole(original),
                },
                may('ac', 'delete') && {
                  label: 'Delete',
                  icon: 'trash',
                  confirm: 'This only works when nobody holds the role.',
                  onClick: () =>
                    runAction(() => deleteRole(original.id), {
                      title: 'Role deleted',
                      message: roleLabel(original.role),
                    }),
                },
              ]}
            />
          ),
      },
    ],
    // The API functions only read the active organization, which `membership` stands for
    [membership, may, resources]
  );

  return (
    <StateFullDataTable
      data={roles}
      isLoading={isLoading}
      error={error}
      columns={columns}
      onAdd={may('ac', 'create') ? () => launchRole() : undefined}
    />
  );
};
