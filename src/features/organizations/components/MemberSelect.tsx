import React from 'react';
import { Select, SelectProps } from '@mantine/core';
import { useActiveOrganization } from '@/features/organization-context/hooks';
import { useMembers } from '../hooks';

type MemberSelectProps = Omit<SelectProps, 'data'>;

/** Picks someone from the active organization. */
export const MemberSelect: React.FC<MemberSelectProps> = (props) => {
  const { organizationId } = useActiveOrganization();
  const { members, isLoading } = useMembers(organizationId);
  return (
    <Select
      {...props}
      data={members.map(({ userId, user }) => ({ value: userId, label: user.name || user.email }))}
      searchable
      allowDeselect={false}
      nothingFoundMessage={isLoading ? 'Loading…' : 'No one found'}
    />
  );
};
