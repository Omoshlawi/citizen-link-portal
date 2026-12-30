import { useMemo } from 'react';
import { ColumnDef } from '@tanstack/react-table';
import { Text } from '@mantine/core';
import { StateFullDataTable } from '@/components';
import {
  useActiveOrganization,
  useOrganizationPermissions,
} from '@/features/organization-context/hooks';
import { RowMenu } from '../../components';
import { useDesks, useMembersApi } from '../../hooks';
import { Desk } from '../../types';
import { launchDesk } from '../../utils/launchForms';
import { runAction } from '../../utils/runAction';

export const DesksTab = () => {
  const { membership } = useActiveOrganization();
  const { may } = useOrganizationPermissions();
  const { desks, isLoading, error } = useDesks();
  const { deleteDesk } = useMembersApi();

  const columns = useMemo<ColumnDef<Desk>[]>(
    () => [
      {
        header: 'Desk',
        id: 'name',
        cell: ({ row: { original } }) => (
          <Text size="sm" fw={500}>
            {original.name}
          </Text>
        ),
      },
      {
        header: 'People',
        id: 'members',
        cell: ({ row: { original } }) => (
          <Text size="sm" c={original.members.length ? undefined : 'dimmed'}>
            {original.members.map(({ name }) => name).join(', ') || 'Nobody yet'}
          </Text>
        ),
      },
      {
        id: 'actions',
        header: '',
        size: 40,
        cell: ({ row: { original } }) => (
          <RowMenu
            name={original.name}
            actions={[
              may('team', 'update') && {
                label: 'Edit',
                icon: 'edit',
                onClick: () => launchDesk(original),
              },
              may('team', 'delete') && {
                label: 'Delete',
                icon: 'trash',
                confirm: 'The people at it stay in the organization.',
                onClick: () =>
                  runAction(() => deleteDesk(original.id), {
                    title: 'Desk deleted',
                    message: original.name,
                  }),
              },
            ]}
          />
        ),
      },
    ],
    // The API functions only read the active organization, which `membership` stands for
    [membership, may]
  );

  return (
    <StateFullDataTable
      data={desks}
      isLoading={isLoading}
      error={error}
      columns={columns}
      onAdd={may('team', 'create') ? () => launchDesk() : undefined}
      nothingFoundMessage="No desks. Add them if people work at different places here, such as gates."
    />
  );
};
