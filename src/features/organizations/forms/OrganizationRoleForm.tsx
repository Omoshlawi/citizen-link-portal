import React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { Alert, Checkbox, Input, Skeleton, Stack, TextInput } from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import { TablerIcon } from '@/components';
import { useOrganizationPermissions } from '@/features/organization-context/hooks';
import { roleLabel } from '@/features/organization-context/utils';
import { handleApiErrors } from '@/lib/api';
import { FormPanel } from '../components';
import { useMembersApi, useOrganizationResources } from '../hooks';
import { OrganizationRole, OrganizationRoleFormData } from '../types';
import { givesAwayControl, withRolesVisible } from '../utils/rolePermissions';
import { OrganizationRoleSchema } from '../utils/validation';

type OrganizationRoleFormProps = { role?: OrganizationRole; onClose: () => void };

const OrganizationRoleForm: React.FC<OrganizationRoleFormProps> = ({ role, onClose }) => {
  const { createRole, updateRole } = useMembersApi();
  const { resources, isLoading } = useOrganizationResources();
  const { may } = useOrganizationPermissions();
  const form = useForm<OrganizationRoleFormData>({
    resolver: zodResolver(OrganizationRoleSchema),
    defaultValues: {
      name: role ? roleLabel(role.role) : '',
      description: role?.description ?? '',
      permission: role?.permission ?? {},
    },
  });
  const { errors, isSubmitting } = form.formState;

  const handleSubmit = form.handleSubmit(async ({ name, description, permission }) => {
    const data = {
      role: name.toLowerCase().replace(/[\s_-]+/g, '-'),
      description,
      permission: withRolesVisible(permission),
    };
    try {
      await (role ? updateRole(role.id, data) : createRole(data));
      showNotification({ title: 'Role saved', message: name, color: 'green' });
      onClose();
    } catch (error) {
      form.setError('root', { message: handleApiErrors(error).detail });
    }
  });

  return (
    <FormPanel
      onSubmit={handleSubmit}
      onClose={onClose}
      submitLabel={role ? 'Save' : 'Create role'}
      isSubmitting={isSubmitting}
      error={errors.root?.message}
    >
      <TextInput
        {...form.register('name')}
        label="Name"
        placeholder="e.g. Night guard"
        description={role ? 'A role keeps its name, as people already hold it' : undefined}
        disabled={Boolean(role)}
        error={errors.name?.message}
        required
      />
      <TextInput
        {...form.register('description')}
        label="Description"
        placeholder="What people with this role do"
        error={errors.description?.message}
      />
      <Controller
        control={form.control}
        name="permission"
        render={({ field, fieldState }) => (
          <Input.Wrapper label="What this role can do" required error={fieldState.error?.message}>
            {givesAwayControl(field.value) && (
              <Alert
                my="xs"
                color="yellow"
                variant="light"
                icon={<TablerIcon name="alertTriangle" size={16} />}
              >
                Someone who can invite people or change their roles can make anyone an
                administrator, including themselves.
              </Alert>
            )}
            {isLoading ? (
              <Skeleton height={200} mt="xs" />
            ) : (
              <Stack gap="lg" mt="xs">
                {resources.map((resource) => (
                  <Checkbox.Group
                    key={resource.slug}
                    label={resource.name}
                    description={resource.description}
                    value={field.value[resource.slug] ?? []}
                    onChange={(actions) =>
                      field.onChange({ ...field.value, [resource.slug]: actions })
                    }
                  >
                    <Stack gap={6} mt={6}>
                      {resource.actions.map(({ slug, name }) => (
                        <Checkbox
                          key={slug}
                          value={slug}
                          label={name}
                          // Nobody can give a role more than they hold themselves
                          disabled={!may(resource.slug, slug)}
                        />
                      ))}
                    </Stack>
                  </Checkbox.Group>
                ))}
              </Stack>
            )}
          </Input.Wrapper>
        )}
      />
    </FormPanel>
  );
};

export default OrganizationRoleForm;
