import React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { MultiSelect, TextInput } from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import { useOrganizationPermissions } from '@/features/organization-context/hooks';
import { handleApiErrors } from '@/lib/api';
import { FormPanel } from '../components';
import { useMembers, useMembersApi } from '../hooks';
import { Desk, DeskFormData } from '../types';
import { DeskSchema } from '../utils/validation';

type DeskFormProps = { desk?: Desk; onClose: () => void };

/** A desk's name and the people who work at it. */
const DeskForm: React.FC<DeskFormProps> = ({ desk, onClose }) => {
  const { createDesk, renameDesk, addToDesk, removeFromDesk } = useMembersApi();
  const { members } = useMembers();
  const { may } = useOrganizationPermissions();
  const before = desk?.members.map(({ userId }) => userId) ?? [];
  const form = useForm<DeskFormData>({
    resolver: zodResolver(DeskSchema),
    defaultValues: { name: desk?.name ?? '', memberIds: before },
  });

  const handleSubmit = form.handleSubmit(async ({ name, memberIds }) => {
    try {
      const id = desk?.id ?? (await createDesk(name));
      if (desk && desk.name !== name) {
        await renameDesk(id, name);
      }
      for (const userId of memberIds.filter((member) => !before.includes(member))) {
        await addToDesk(id, userId);
      }
      for (const userId of before.filter((member) => !memberIds.includes(member))) {
        await removeFromDesk(id, userId);
      }
      showNotification({ title: 'Desk saved', message: name, color: 'green' });
    } catch (error) {
      if (desk) {
        form.setError('root', { message: handleApiErrors(error).detail });
        return;
      }
      // It may exist by now, so closing avoids making it twice
      showNotification({
        title: 'The desk was not fully saved',
        message: handleApiErrors(error).detail,
        color: 'red',
      });
    }
    onClose();
  });

  return (
    <FormPanel
      onSubmit={handleSubmit}
      onClose={onClose}
      submitLabel={desk ? 'Save' : 'Create desk'}
      isSubmitting={form.formState.isSubmitting}
      error={form.formState.errors.root?.message}
    >
      <TextInput
        {...form.register('name')}
        label="Name"
        placeholder="e.g. Gate A"
        error={form.formState.errors.name?.message}
        required
      />
      <Controller
        control={form.control}
        name="memberIds"
        render={({ field }) => (
          <MultiSelect
            label="People"
            description="They must already belong to the organization"
            placeholder={field.value.length ? undefined : 'Who works here?'}
            data={members.map(({ userId, user }) => ({ value: userId, label: user.name }))}
            value={field.value}
            onChange={field.onChange}
            // Putting someone at a desk changes their membership
            disabled={!may('member', 'update')}
            searchable
          />
        )}
      />
    </FormPanel>
  );
};

export default DeskForm;
