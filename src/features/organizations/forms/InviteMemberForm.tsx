import React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { MultiSelect, TextInput } from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import { handleApiErrors } from '@/lib/api';
import { FormPanel, RolesInput } from '../components';
import { useDesks, useMembersApi } from '../hooks';
import { InviteMemberFormData } from '../types';
import { InviteMemberSchema } from '../utils/validation';

const InviteMemberForm: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { invite } = useMembersApi();
  const { desks } = useDesks();
  const form = useForm<InviteMemberFormData>({
    resolver: zodResolver(InviteMemberSchema),
    defaultValues: { email: '', roles: [], deskIds: [] },
  });

  const handleSubmit = form.handleSubmit(async ({ email, roles, deskIds }) => {
    try {
      await invite(email, roles, deskIds);
      showNotification({ title: 'Invitation sent', message: email, color: 'green' });
      onClose();
    } catch (error) {
      form.setError('root', { message: handleApiErrors(error).detail });
    }
  });

  return (
    <FormPanel
      onSubmit={handleSubmit}
      onClose={onClose}
      submitLabel="Send invitation"
      isSubmitting={form.formState.isSubmitting}
      error={form.formState.errors.root?.message}
    >
      <TextInput
        {...form.register('email')}
        type="email"
        label="Email"
        description="They must sign in with this address to accept"
        error={form.formState.errors.email?.message}
        required
      />
      <Controller
        control={form.control}
        name="roles"
        render={({ field, fieldState }) => (
          <RolesInput
            value={field.value}
            onChange={field.onChange}
            error={fieldState.error?.message}
          />
        )}
      />
      {desks.length > 0 && (
        <Controller
          control={form.control}
          name="deskIds"
          render={({ field }) => (
            <MultiSelect
              label="Desks"
              placeholder={field.value.length ? undefined : 'Optional'}
              data={desks.map(({ id, name }) => ({ value: id, label: name }))}
              value={field.value}
              onChange={field.onChange}
              searchable
            />
          )}
        />
      )}
    </FormPanel>
  );
};

export default InviteMemberForm;
