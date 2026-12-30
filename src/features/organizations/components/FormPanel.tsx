import React, { FormEventHandler, PropsWithChildren } from 'react';
import { Alert, Button, Group, ScrollArea, Stack } from '@mantine/core';
import { TablerIcon } from '@/components';

type FormPanelProps = PropsWithChildren<{
  onSubmit: FormEventHandler;
  onClose: () => void;
  submitLabel: string;
  isSubmitting: boolean;
  error?: string;
}>;

/** A form filling the side panel: scrolling fields with its buttons fixed below. */
export const FormPanel: React.FC<FormPanelProps> = ({
  onSubmit,
  onClose,
  submitLabel,
  isSubmitting,
  error,
  children,
}) => (
  <form
    onSubmit={onSubmit}
    noValidate
    style={{ height: '100%', display: 'flex', flexDirection: 'column' }}
  >
    <ScrollArea flex={1} p="md">
      <Stack gap="md">
        {children}
        {error && (
          <Alert variant="light" color="red" icon={<TablerIcon name="alertTriangle" size={16} />}>
            {error}
          </Alert>
        )}
      </Stack>
    </ScrollArea>
    <Group gap={1} px="md" pb="md">
      <Button flex={1} variant="default" radius={0} onClick={onClose} disabled={isSubmitting}>
        Cancel
      </Button>
      <Button flex={1} radius={0} type="submit" loading={isSubmitting}>
        {submitLabel}
      </Button>
    </Group>
  </form>
);
