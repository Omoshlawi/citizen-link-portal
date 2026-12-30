import { useMemo } from 'react';
import { ColumnDef } from '@tanstack/react-table';
import { Badge, Select } from '@mantine/core';
import { StateFullDataTable } from '@/components';
import {
  useActiveOrganization,
  useOrganizationPermissions,
} from '@/features/organization-context/hooks';
import { parseRoles } from '@/features/organization-context/utils';
import { useTableUrlFilters } from '@/hooks/useTableUrlFilters';
import { formatDateTime } from '@/lib/utils/helpers';
import { RoleBadges, RowMenu } from '../../components';
import { useInvitations, useMembersApi } from '../../hooks';
import { Invitation, InvitationStatus } from '../../types';
import { runAction } from '../../utils/runAction';

type ShownStatus = InvitationStatus | 'expired';

const STATUS: Record<ShownStatus, { label: string; color: string }> = {
  pending: { label: 'Waiting', color: 'civicGold' },
  expired: { label: 'Expired', color: 'orange' },
  accepted: { label: 'Accepted', color: 'civicGreen' },
  rejected: { label: 'Declined', color: 'red' },
  canceled: { label: 'Cancelled', color: 'gray' },
};

/** The API leaves an invitation pending after its time runs out. */
const shownStatus = ({ status, expiresAt }: Invitation): ShownStatus =>
  status === 'pending' && new Date(expiresAt) < new Date() ? 'expired' : status;

export const InvitationsTab = () => {
  const { page, pageSize, setPage, setPageSize, status, setStatus } = useTableUrlFilters();
  const { membership } = useActiveOrganization();
  const { may } = useOrganizationPermissions();
  const { invitations, isLoading, error } = useInvitations();
  const { invite, resendInvitation, cancelInvitation } = useMembersApi();

  const matching = invitations
    .filter((invitation) => !status || shownStatus(invitation) === status)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const columns = useMemo<ColumnDef<Invitation>[]>(
    () => [
      { header: 'Email', accessorKey: 'email' },
      {
        header: 'Roles',
        id: 'role',
        cell: ({ row: { original } }) => <RoleBadges role={original.role} />,
      },
      {
        header: 'Status',
        id: 'status',
        cell: ({ row: { original } }) => {
          const { label, color } = STATUS[shownStatus(original)];
          return (
            <Badge size="sm" variant="light" color={color}>
              {label}
            </Badge>
          );
        },
      },
      {
        header: 'Sent',
        id: 'createdAt',
        cell: ({ row: { original } }) => formatDateTime(original.createdAt),
      },
      {
        header: 'Expires',
        id: 'expiresAt',
        cell: ({ row: { original } }) =>
          original.status === 'pending' ? formatDateTime(original.expiresAt) : '—',
      },
      {
        id: 'actions',
        header: '',
        size: 40,
        cell: ({ row: { original } }) => {
          const { id, email, role } = original;
          const shown = shownStatus(original);
          if (original.status !== 'pending') {
            return null;
          }
          return (
            <RowMenu
              name={email}
              actions={[
                may('invitation', 'create') && {
                  label: 'Send again',
                  icon: 'mailForward',
                  onClick: () =>
                    // An expired one can't be extended, so it is replaced
                    runAction(
                      () =>
                        shown === 'expired'
                          ? invite(email, parseRoles(role), [])
                          : resendInvitation(email, parseRoles(role)),
                      { title: 'Invitation sent again', message: email }
                    ),
                },
                may('invitation', 'cancel') && {
                  label: 'Cancel invitation',
                  icon: 'ban',
                  confirm: 'The link in the email stops working.',
                  onClick: () =>
                    runAction(() => cancelInvitation(id), {
                      title: 'Invitation cancelled',
                      message: email,
                    }),
                },
              ]}
            />
          );
        },
      },
    ],
    // The API functions only read the active organization, which `membership` stands for
    [membership, may]
  );

  return (
    <StateFullDataTable
      data={matching.slice((page - 1) * pageSize, page * pageSize)}
      isLoading={isLoading}
      error={error}
      columns={columns}
      nothingFoundMessage="No invitations."
      renderActions={() => (
        <Select
          placeholder="Status"
          data={Object.entries(STATUS).map(([value, { label }]) => ({ value, label }))}
          value={status}
          onChange={setStatus}
          size="xs"
          clearable
          w={140}
        />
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
