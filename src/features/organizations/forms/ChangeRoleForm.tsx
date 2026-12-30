import React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { showNotification } from '@mantine/notifications';
import { parseRoles } from '@/features/organization-context/utils';
import { handleApiErrors } from '@/lib/api';
import { FormPanel, RolesInput } from '../components';
import { useMembersApi } from '../hooks';
import { ChangeRoleFormData, OrganizationMember } from '../types';
import { ChangeRoleSchema } from '../utils/validation';

type ChangeRoleFormProps = { member: OrganizationMember; onClose: () => void };

const ChangeRoleForm: React.FC<ChangeRoleFormProps> = ({ member, onClose }) => {
  const { changeRole } = useMembersApi();
  const form = useForm<ChangeRoleFormData>({
    resolver: zodResolver(ChangeRoleSchema),
    defaultValues: { roles: parseRoles(member.role) },
  });

  const handleSubmit = form.handleSubmit(async ({ roles }) => {
    try {
      await changeRole(member.id, roles);
      showNotification({ title: 'Roles saved', message: member.user.name, color: 'green' });
      onClose();
    } catch (error) {
      form.setError('root', { message: handleApiErrors(error).detail });
    }
  });

  return (
    <FormPanel
      onSubmit={handleSubmit}
      onClose={onClose}
      submitLabel="Save"
      isSubmitting={form.formState.isSubmitting}
      error={form.formState.errors.root?.message}
    >
      <Controller
        control={form.control}
        name="roles"
        render={({ field, fieldState }) => (
          <RolesInput
            description="Someone with several roles can do everything each one allows"
            value={field.value}
            onChange={field.onChange}
            error={fieldState.error?.message}
          />
        )}
      />
    </FormPanel>
  );
};

export default ChangeRoleForm;
