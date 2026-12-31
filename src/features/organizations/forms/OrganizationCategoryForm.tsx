import React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Textarea, TextInput } from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import { handleApiErrors } from '@/lib/api';
import { FormPanel } from '../components';
import { useOrganizationCategoriesApi } from '../hooks';
import {
  OrganizationCategory,
  OrganizationCategoryFormData,
  OrganizationCategoryFormInput,
} from '../types';
import { OrganizationCategorySchema } from '../utils/validation';

type OrganizationCategoryFormProps = { category?: OrganizationCategory; onClose: () => void };

/** e.g. "Bus Station" → `BUS_STATION`. */
const suggestCode = (name: string) =>
  name
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, '_')
    .replace(/^[_0-9]+|_+$/g, '');

const OrganizationCategoryForm: React.FC<OrganizationCategoryFormProps> = ({
  category,
  onClose,
}) => {
  const { createCategory, updateCategory } = useOrganizationCategoriesApi();
  const form = useForm<OrganizationCategoryFormInput, unknown, OrganizationCategoryFormData>({
    resolver: zodResolver(OrganizationCategorySchema),
    defaultValues: {
      name: category?.name ?? '',
      code: category?.code ?? '',
      description: category?.description ?? '',
    },
  });
  const { errors, isSubmitting, dirtyFields } = form.formState;

  const handleSubmit = form.handleSubmit(async ({ code, ...details }) => {
    try {
      await (category
        ? updateCategory(category.id, details)
        : createCategory({ code, ...details }));
      showNotification({ title: 'Category saved', message: details.name, color: 'green' });
      onClose();
    } catch (error) {
      form.setError('root', { message: handleApiErrors(error).detail });
    }
  });

  return (
    <FormPanel
      onSubmit={handleSubmit}
      onClose={onClose}
      submitLabel={category ? 'Save' : 'Create category'}
      isSubmitting={isSubmitting}
      error={errors.root?.message}
    >
      <TextInput
        {...form.register('name', {
          onChange: (event) => {
            // Follows the name until someone writes their own
            if (!category && !dirtyFields.code) {
              form.setValue('code', suggestCode(event.target.value));
            }
          },
        })}
        label="Name"
        placeholder="e.g. Bus Station"
        error={errors.name?.message}
        required
      />
      <TextInput
        {...form.register('code')}
        label="Code"
        description={category ? "The code can't be changed" : "You can't change it later"}
        placeholder="e.g. BUS_STATION"
        error={errors.code?.message}
        disabled={Boolean(category)}
        required
      />
      <Textarea
        {...form.register('description')}
        label="Description"
        placeholder="What belongs in this category?"
        error={errors.description?.message}
        autosize
        minRows={3}
      />
    </FormPanel>
  );
};

export default OrganizationCategoryForm;
