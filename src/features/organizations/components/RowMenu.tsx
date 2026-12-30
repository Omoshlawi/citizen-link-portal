import React from 'react';
import { ActionIcon, Menu, Text } from '@mantine/core';
import { modals } from '@mantine/modals';
import { TablerIcon, TablerIconName } from '@/components';

export type RowAction = {
  label: string;
  icon: TablerIconName;
  onClick: () => unknown;
  /** Asks first, explaining what will happen. */
  confirm?: string;
};

/** The actions of a table row. Hidden when there are none. */
export const RowMenu: React.FC<{ name: string; actions: (RowAction | false)[] }> = ({
  name,
  actions,
}) => {
  const offered = actions.filter((action): action is RowAction => Boolean(action));
  if (!offered.length) {
    return null;
  }
  return (
    <Menu position="bottom-end" width={200}>
      <Menu.Target>
        <ActionIcon variant="subtle" color="gray" size="sm" aria-label={`Actions for ${name}`}>
          <TablerIcon name="dots" size={14} />
        </ActionIcon>
      </Menu.Target>
      <Menu.Dropdown>
        {offered.map(({ label, icon, onClick, confirm }) => (
          <Menu.Item
            key={label}
            leftSection={<TablerIcon name={icon} size={14} />}
            color={confirm ? 'red' : undefined}
            onClick={() =>
              confirm
                ? modals.openConfirmModal({
                    title: `${label}: ${name}`,
                    children: <Text size="sm">{confirm}</Text>,
                    labels: { confirm: label, cancel: 'Go back' },
                    confirmProps: { color: 'red' },
                    onConfirm: () => void onClick(),
                  })
                : void onClick()
            }
          >
            {label}
          </Menu.Item>
        ))}
      </Menu.Dropdown>
    </Menu>
  );
};
