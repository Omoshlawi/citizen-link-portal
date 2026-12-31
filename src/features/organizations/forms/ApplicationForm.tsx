import React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, FormProvider, useForm } from 'react-hook-form';
import { Alert, Button, FileInput, Select, SimpleGrid, Stack } from '@mantine/core';
import { TablerIcon } from '@/components';
import { usePublicConfig } from '@/hooks/usePublicConfig';
import { handleApiErrors } from '@/lib/api';
import { useApplicationsApi, useOrganizationCategories } from '../hooks';
import { ApplicationFormData, ApplicationFormInput, OrganizationApplication } from '../types';
import { ApplicationSchema } from '../utils/validation';
import { LocationFields, SectionTitle, TextField } from './OrganizationFields';

/** Asks for a main organization. A rejected application fills it in again, except for the proof. */
const ApplicationForm: React.FC<{ previous?: OrganizationApplication }> = ({ previous }) => {
  const { countryCode } = usePublicConfig();
  const { categories } = useOrganizationCategories();
  const { apply } = useApplicationsApi();
  const form = useForm<ApplicationFormInput, unknown, ApplicationFormData>({
    resolver: zodResolver(ApplicationSchema),
    defaultValues: {
      name: previous?.name ?? '',
      categoryId: previous?.category.id ?? '',
      level1: previous?.level1 ?? '',
      level2: previous?.level2 ?? '',
      level3: previous?.level3 ?? '',
      address1: previous?.address1 ?? '',
      address2: previous?.address2 ?? '',
      landmark: previous?.landmark ?? '',
      postalCode: previous?.postalCode ?? '',
      phoneNumber: previous?.phoneNumber ?? '',
      email: previous?.email ?? '',
      position: previous?.position ?? '',
      registrationNumber: previous?.registrationNumber ?? '',
    },
  });
  const { errors, isSubmitting } = form.formState;

  const handleSubmit = form.handleSubmit(async (data) => {
    try {
      await apply(data);
    } catch (error) {
      const { detail, ...fields } = handleApiErrors<ApplicationFormInput>(error);
      form.setError('root', {
        message: detail ?? Object.values(fields)[0] ?? 'It was not sent. Please try again.',
      });
    }
  });

  return (
    <FormProvider {...form}>
      <form onSubmit={handleSubmit} noValidate style={{ width: '100%' }}>
        <Stack gap="md">
          <SectionTitle>Organization</SectionTitle>
          <SimpleGrid cols={{ base: 1, sm: 2 }}>
            <TextField name="name" label="Name" placeholder="e.g. Juja High School" required />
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
                  searchable
                  required
                />
              )}
            />
            <TextField
              name="phoneNumber"
              label="Official phone number"
              description="Without the leading 0"
              inputMode="numeric"
              required
            />
            <TextField
              name="email"
              label="Official email"
              description="Both are shown to the public"
              type="email"
            />
          </SimpleGrid>

          <SectionTitle>Location</SectionTitle>
          <LocationFields country={countryCode} />

          <SectionTitle>Proof</SectionTitle>
          <SimpleGrid cols={{ base: 1, sm: 2 }}>
            <TextField
              name="position"
              label="Your position there"
              placeholder="e.g. Head Teacher"
              required
            />
            <TextField
              name="registrationNumber"
              label="Registration number"
              placeholder="If it has one"
            />
          </SimpleGrid>
          <Controller
            control={form.control}
            name="proof"
            render={({ field, fieldState }) => (
              <FileInput
                label="Proof of registration"
                description="Certificate of incorporation, business registration certificate, or an official letter. PDF, JPG or PNG, up to 10 MB."
                placeholder="Choose a file"
                accept="application/pdf,image/jpeg,image/png"
                leftSection={<TablerIcon name="upload" size={16} />}
                value={field.value ?? null}
                onChange={(file) => field.onChange(file ?? undefined)}
                onBlur={field.onBlur}
                error={fieldState.error?.message}
                clearable
                required
              />
            )}
          />

          {errors.root && (
            <Alert color="red" variant="light">
              {errors.root.message}
            </Alert>
          )}
          <Button type="submit" loading={isSubmitting}>
            Send application
          </Button>
        </Stack>
      </form>
    </FormProvider>
  );
};

export default ApplicationForm;
