import React from 'react';
import { Badge, Button, Group, Menu, Stack, Text } from '@mantine/core';
import { TablerIcon } from '@/components';
import { useStartableOperations } from '../hooks/useStartableOperations';
import { launchOperation } from '../utils/launchOperation';
import { getOperationIcon } from './operationIcons';

/** Lists only what the person's role allows; hidden when that is nothing. */
export const NewOperationMenu: React.FC = () => {
  const { operationTypes, isLoading } = useStartableOperations();

  if (!isLoading && operationTypes.length === 0) {
    return null;
  }

  return (
    <Menu position="bottom-end" width={320} shadow="md">
      <Menu.Target>
        <Button leftSection={<TablerIcon name="plus" size={14} />} loading={isLoading} size="sm">
          New operation
        </Button>
      </Menu.Target>
      <Menu.Dropdown>
        {operationTypes.map((type) => (
          <Menu.Item
            key={type.id}
            leftSection={<TablerIcon name={getOperationIcon(type.code)} size={14} />}
            onClick={() => launchOperation(type)}
          >
            <Stack gap={1}>
              <Group gap={6} wrap="nowrap">
                <Text size="sm" fw={500} lh={1.2}>
                  {type.name}
                </Text>
                {type.isHighPrivilege && (
                  <Badge size="xs" variant="light" color="orange">
                    Needs approval
                  </Badge>
                )}
              </Group>
              {type.description && (
                <Text size="xs" c="dimmed" lh={1.3}>
                  {type.description}
                </Text>
              )}
            </Stack>
          </Menu.Item>
        ))}
      </Menu.Dropdown>
    </Menu>
  );
};
