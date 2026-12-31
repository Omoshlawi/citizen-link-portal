import React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, SubmitHandler, useForm } from 'react-hook-form';
import {
  Button,
  Divider,
  Group,
  NumberInput,
  Select,
  SimpleGrid,
  Stack,
  Text,
  TextInput,
} from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import { HierarchyLevelSelect } from '@/components/form-components';
import { usePublicConfig } from '@/hooks/usePublicConfig';
import { useUserHasSystemAccess } from '@/hooks/useSystemAccess';
import { handleApiErrors } from '@/lib/api';
import { OpeningHoursInput } from '../components';
import { useOrganizationCategories, useOrganizationsApi } from '../hooks';
import { OrganizationFormData, OrganizationFormInput, PublicOrganization } from '../types';
import { OrganizationSchema } from '../utils/validation';

const MAY_CREATE = { organization: ['create'] };

type OrganizationFormProps = {
  organization?: PublicOrganization;
  closeWorkspace?: () => void;
};

const OrganizationForm: React.FC<OrganizationFormProps> = ({ organization, closeWorkspace }) => {
  const isEdit = Boolean(organization);
  const { countryCode, addressLocaleSpec, isLoading } = usePublicConfig();
  const { categories: offered } = useOrganizationCategories();
  // An organization keeps its category after it is retired
  const own = organization?.category;
  const categories = own && !offered.some(({ id }) => id === own.id) ? [own, ...offered] : offered;
  const { createOrganization, updateOrganization } = useOrganizationsApi();
  // What kind of place it is stays with the people who run the platform
  const { hasAccess: mayCategorise } = useUserHasSystemAccess(MAY_CREATE);

  // Fixed per deployment; an existing organization keeps its own.
  const country = organization?.country ?? countryCode;

  const form = useForm<OrganizationFormInput, unknown, OrganizationFormData>({
    defaultValues: {
      name: organization?.name ?? '',
      categoryId: organization?.category.id ?? '',
      phoneNumber: organization?.phoneNumber ?? '',
      email: organization?.email ?? '',
      level1: organization?.level1 ?? '',
      level2: organization?.level2 ?? '',
      level3: organization?.level3 ?? '',
      address1: organization?.address1 ?? '',
      address2: organization?.address2 ?? '',
      landmark: organization?.landmark ?? '',
      postalCode: organization?.postalCode ?? '',
      latitude: organization?.latitude ?? null,
      longitude: organization?.longitude ?? null,
      openingHours: organization?.openingHours ?? [],
    },
    resolver: zodResolver(OrganizationSchema),
  });

  const level1 = form.watch('level1');
  const level2 = form.watch('level2');

  const levelLabel = (level: 'level1' | 'level2' | 'level3', fallback: string) =>
    addressLocaleSpec?.levels.find((spec) => spec.level === level)?.label ?? fallback;

  const handleSubmit: SubmitHandler<OrganizationFormData> = async (data) => {
    try {
      if (organization) {
        const { categoryId, ...details } = data;
        // Sent only when changed: a retired one can be kept but not chosen
        const recategorised = mayCategorise && categoryId !== organization.category.id;
        await updateOrganization(organization.id, recategorised ? data : details);
      } else {
        await createOrganization(data);
      }
      showNotification({
        title: isEdit ? 'Changes saved' : 'Organization created',
        message: data.name,
        color: 'green',
      });
      closeWorkspace?.();
    } catch (error) {
      const detail = handleApiErrors(error).detail ?? 'Please try again';
      // Better Auth reports a refused field as "field: reason"
      const [, field, reason] = /^(\w+)[\w.]*: (.+)$/.exec(detail) ?? [];
      if (field && field in data) {
        form.setError(field as keyof OrganizationFormInput, { message: reason });
      } else {
        showNotification({
          title: 'The organization was not saved',
          message: detail,
          color: 'red',
        });
      }
    }
  };

  const sectionTitle = (label: string) => (
    <Divider
      labelPosition="left"
      label={
        <Text size="sm" fw={600}>
          {label}
        </Text>
      }
    />
  );

  const textField = (
    name: keyof OrganizationFormInput,
    label: string,
    props: React.ComponentProps<typeof TextInput> = {}
  ) => (
    <Controller
      control={form.control}
      name={name}
      render={({ field, fieldState }) => (
        <TextInput
          {...props}
          {...field}
          value={(field.value as string) ?? ''}
          label={label}
          error={fieldState.error?.message}
        />
      )}
    />
  );

  return (
    <form onSubmit={form.handleSubmit(handleSubmit)} style={{ height: '100%' }}>
      <Stack gap="lg" p="md" h="100%" justify="space-between">
        <Stack gap="md">
          {sectionTitle('General')}
          <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md">
            {textField('name', 'Name', { required: true, placeholder: 'e.g. Juja Police Station' })}
            <Controller
              control={form.control}
              name="categoryId"
              render={({ field, fieldState }) => (
                <Select
                  label="Category"
                  placeholder="What kind of place is it?"
                  data={categories.map(({ id, name }) => ({ value: id, label: name }))}
                  value={field.value || null}
                  onChange={(value) => field.onChange(value ?? '')}
                  onBlur={field.onBlur}
                  error={fieldState.error?.message}
                  disabled={isEdit && !mayCategorise}
                  searchable
                  required
                />
              )}
            />
            {textField('phoneNumber', 'Phone number', {
              description: 'Without the country code or leading 0',
              inputMode: 'numeric',
            })}
            {textField('email', 'Email', {
              type: 'email',
              description: 'Shown to the public',
            })}
          </SimpleGrid>

          {sectionTitle('Location')}
          <SimpleGrid cols={{ base: 1, sm: 3 }} spacing="md">
            <Controller
              control={form.control}
              name="level1"
              render={({ field, fieldState }) => (
                <HierarchyLevelSelect
                  level={1}
                  country={country}
                  label={levelLabel('level1', 'Level 1')}
                  required
                  value={field.value}
                  error={fieldState.error?.message}
                  onChange={(value) => {
                    field.onChange(value);
                    form.setValue('level2', '');
                    form.setValue('level3', '');
                  }}
                />
              )}
            />
            <Controller
              control={form.control}
              name="level2"
              render={({ field, fieldState }) => (
                <HierarchyLevelSelect
                  level={2}
                  country={country}
                  parentName={level1}
                  label={levelLabel('level2', 'Level 2')}
                  value={field.value ?? ''}
                  error={fieldState.error?.message}
                  onChange={(value) => {
                    field.onChange(value);
                    form.setValue('level3', '');
                  }}
                />
              )}
            />
            <Controller
              control={form.control}
              name="level3"
              render={({ field, fieldState }) => (
                <HierarchyLevelSelect
                  level={3}
                  country={country}
                  parentName={level2}
                  label={levelLabel('level3', 'Level 3')}
                  value={field.value ?? ''}
                  error={fieldState.error?.message}
                  onChange={field.onChange}
                />
              )}
            />
          </SimpleGrid>
          <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md">
            {textField('address1', 'Address line 1', {
              required: true,
              placeholder: 'Building and street',
            })}
            {textField('address2', 'Address line 2', { placeholder: 'Floor, office, etc.' })}
            {textField('landmark', 'Landmark')}
            {textField('postalCode', 'Postal code')}
          </SimpleGrid>

          {sectionTitle('Map position')}
          <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md">
            {(['latitude', 'longitude'] as const).map((name) => (
              <Controller
                key={name}
                control={form.control}
                name={name}
                render={({ field, fieldState }) => (
                  <NumberInput
                    label={name === 'latitude' ? 'Latitude' : 'Longitude'}
                    value={field.value ?? ''}
                    onChange={(value) => field.onChange(value === '' ? null : value)}
                    onBlur={field.onBlur}
                    decimalScale={7}
                    hideControls
                    error={fieldState.error?.message}
                  />
                )}
              />
            ))}
          </SimpleGrid>

          {sectionTitle('Opening hours')}
          <Controller
            control={form.control}
            name="openingHours"
            render={({ field, fieldState }) => (
              <OpeningHoursInput
                value={field.value}
                onChange={field.onChange}
                error={fieldState.error?.message}
              />
            )}
          />
        </Stack>

        <Group gap={1}>
          <Button flex={1} variant="default" radius={0} onClick={closeWorkspace}>
            Cancel
          </Button>
          <Button
            flex={1}
            radius={0}
            type="submit"
            loading={form.formState.isSubmitting}
            disabled={form.formState.isSubmitting || isLoading}
          >
            {isEdit ? 'Save changes' : 'Create organization'}
          </Button>
        </Group>
      </Stack>
    </form>
  );
};

export default OrganizationForm;
