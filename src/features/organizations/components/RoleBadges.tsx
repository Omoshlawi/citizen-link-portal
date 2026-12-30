import React from 'react';
import { Badge, Group } from '@mantine/core';
import { parseRoles, roleLabel } from '@/features/organization-context/utils';

export const RoleBadges: React.FC<{ role: string }> = ({ role }) => (
  <Group gap={4}>
    {parseRoles(role).map((slug) => (
      <Badge key={slug} size="sm" variant="light" color="civicBlue">
        {roleLabel(slug)}
      </Badge>
    ))}
  </Group>
);
