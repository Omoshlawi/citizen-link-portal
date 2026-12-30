import { FC } from 'react';
import { Badge, Group, Radio, Stack, Text } from '@mantine/core';
import { Membership } from '../types';

/** Turns a role slug such as `front-desk` into "Front desk". */
const roleLabel = (slug: string) => {
  const words = slug.trim().replace(/[-_]/g, ' ');
  return words.charAt(0).toUpperCase() + words.slice(1);
};

const SelectableOrganizationTile: FC<{ membership: Membership }> = ({
  membership: { organization, organizationId, role },
}) => (
  <Radio.Card value={organizationId} p="sm" radius={0} aria-label={organization.name}>
    <Group justify="space-between" align="center" wrap="nowrap">
      <Stack gap={4} style={{ minWidth: 0 }}>
        <Text size="sm" fw={600} truncate>
          {organization.name}
        </Text>
        <Text size="xs" c="dimmed">
          {[organization.level2, organization.level1].filter(Boolean).join(' · ')}
        </Text>
        <Group gap={4}>
          {role.split(',').map((slug) => (
            <Badge key={slug} size="xs" variant="light" color="civicBlue">
              {roleLabel(slug)}
            </Badge>
          ))}
          {organization.closedAt && (
            <Badge size="xs" variant="light" color="gray">
              Closed
            </Badge>
          )}
        </Group>
      </Stack>
      <Radio.Indicator />
    </Group>
  </Radio.Card>
);

export default SelectableOrganizationTile;
