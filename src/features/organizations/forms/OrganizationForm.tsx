import React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, FormProvider, SubmitHandler, useForm } from 'react-hook-form';
import { Button, Group, NumberInput, Select, SimpleGrid, Stack } from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import { usePublicConfig } from '@/hooks/usePublicConfig';
import { useUserHasSystemAccess } from '@/hooks/useSystemAccess';
import { handleApiErrors } from '@/lib/api';
import { OpeningHoursInput } from '../components';
import { useOrganizationCategories, useOrganizationsApi } from '../hooks';
import { OrganizationFormData, OrganizationFormInput, PublicOrganization } from '../types';
import { OrganizationSchema } from '../utils/validation';
import { LocationFields, SectionTitle, TextField } from './OrganizationFields';

const MAY_CATEGORISE = { organizationApplication: ['review'] };

type OrganizationFormProps = {
  /** The one to edit, or the main organization of a new branch. */
  target: { organization: PublicOrganization } | { main: PublicOrganization };
  closeWorkspace?: () => void;
};

const OrganizationForm: React.FC<OrganizationFormProps> = ({ target, closeWorkspace }) => {
  const organization = 'organization' in target ? target.organization : undefined;
  const main = 'main' in target ? target.main : undefined;
  const { countryCode, isLoading } = usePublicConfig();
  const { categories: offered } = useOrganizationCategories();
  // An organization keeps its category after it is retired
  const own = (organization ?? main)?.category;
  const categories = own && !offered.some(({ id }) => id === own.id) ? [own, ...offered] : offered;
  const { createBranch, updateOrganization } = useOrganizationsApi();
  // What kind of place it is stays with the people who run the platform
  const { hasAccess } = useUserHasSystemAccess(MAY_CATEGORISE);
  // A branch is always the same kind of place as its main
  const isBranch = Boolean(main ?? organization?.parent);
  const mayCategorise = hasAccess && !isBranch;

  // Fixed per deployment; an existing organization keeps its own.
  const country = organization?.country ?? countryCode;

  const form = useForm<OrganizationFormInput, unknown, OrganizationFormData>({
    defaultValues: {
      name: organization?.name ?? '',
      categoryId: own?.id ?? '',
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

  const handleSubmit: SubmitHandler<OrganizationFormData> = async (data) => {
    try {
      const { categoryId, ...details } = data;
      if (organization) {
        // Sent only when changed: a retired one can be kept but not chosen
        const recategorised = mayCategorise && categoryId !== organization.category.id;
        await updateOrganization(organization.id, recategorised ? data : details);
      } else if (main) {
        await createBranch(main.id, details);
      }
      showNotification({
        title: organization ? 'Changes saved' : 'Branch added',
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

  return (
    <FormProvider {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} style={{ height: '100%' }}>
        <Stack gap="lg" p="md" h="100%" justify="space-between">
          <Stack gap="md">
            <SectionTitle>General</SectionTitle>
            <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md">
              <TextField name="name" label="Name" placeholder="e.g. Juja Police Station" required />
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
                    description={isBranch ? 'Same as the main organization' : undefined}
                    disabled={!mayCategorise}
                    searchable
                    required
                  />
                )}
              />
              <TextField
                name="phoneNumber"
                label="Phone number"
                description="Without the country code or leading 0"
                inputMode="numeric"
              />
              <TextField
                name="email"
                label="Email"
                type="email"
                description="Shown to the public"
              />
            </SimpleGrid>

            <SectionTitle>Location</SectionTitle>
            <LocationFields country={country} />

            <SectionTitle>Map position</SectionTitle>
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

            <SectionTitle>Opening hours</SectionTitle>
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
              {organization ? 'Save changes' : 'Add branch'}
            </Button>
          </Group>
        </Stack>
      </form>
    </FormProvider>
  );
};

export default OrganizationForm;
