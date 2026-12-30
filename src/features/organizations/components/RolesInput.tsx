import React from 'react';
import { MultiSelect, MultiSelectProps, Stack, Text } from '@mantine/core';
import { useActiveOrganization } from '@/features/organization-context/hooks';
import { parseRoles, roleLabel } from '@/features/organization-context/utils';
import { useOrganizationRoles } from '../hooks';

const BUILT_IN: Record<string, string> = {
  owner: 'Full control, including who else is an owner.',
  admin: 'Manages people, roles and details, and does all document work.',
  member: 'Belongs here but can’t work with documents.',
};

/** Picks what someone does here, explaining each role. Only an owner can offer owner. */
export const RolesInput: React.FC<Omit<MultiSelectProps, 'data'>> = (props) => {
  const { membership } = useActiveOrganization();
  const { roles, isLoading, error } = useOrganizationRoles();
  const isOwner = parseRoles(membership?.role ?? '').includes('owner');
  const describe = (slug: string) =>
    BUILT_IN[slug] ?? roles.find(({ role }) => role === slug)?.description;

  return (
    <MultiSelect
      label="Roles"
      placeholder={props.value?.length ? undefined : 'What will they do here?'}
      required
      {...props}
      error={props.error ?? (error ? 'Your role doesn’t let you see the roles' : undefined)}
      data={roles
        .filter(({ role }) => isOwner || role !== 'owner')
        .map(({ role }) => ({ value: role, label: roleLabel(role) }))}
      disabled={isLoading}
      searchable
      hidePickedOptions
      renderOption={({ option }) => (
        <Stack gap={0}>
          <Text size="sm">{option.label}</Text>
          {describe(option.value) && (
            <Text size="xs" c="dimmed">
              {describe(option.value)}
            </Text>
          )}
        </Stack>
      )}
    />
  );
};
