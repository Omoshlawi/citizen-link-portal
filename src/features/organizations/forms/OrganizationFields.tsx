import React from 'react';
import { Controller, useFormContext } from 'react-hook-form';
import { Divider, SimpleGrid, Text, TextInput, TextInputProps } from '@mantine/core';
import { HierarchyLevelSelect } from '@/components/form-components';
import { usePublicConfig } from '@/hooks/usePublicConfig';

/** Fields shared by the form of an organization and that of an application for one. */

export const SectionTitle = ({ children }: { children: string }) => (
  <Divider
    labelPosition="left"
    label={
      <Text size="sm" fw={600}>
        {children}
      </Text>
    }
  />
);

export const TextField: React.FC<TextInputProps & { name: string }> = ({ name, ...props }) => {
  const { control } = useFormContext();
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <TextInput
          {...props}
          {...field}
          value={field.value ?? ''}
          error={fieldState.error?.message}
        />
      )}
    />
  );
};

/** Where a place is: its area from the address hierarchy, then the street address. */
export const LocationFields = ({ country }: { country?: string }) => {
  const { addressLocaleSpec } = usePublicConfig();
  const { control, setValue, watch } = useFormContext();
  const level1 = watch('level1');
  const level2 = watch('level2');

  const levelLabel = (level: 'level1' | 'level2' | 'level3', fallback: string) =>
    addressLocaleSpec?.levels.find((spec) => spec.level === level)?.label ?? fallback;

  return (
    <>
      <SimpleGrid cols={{ base: 1, sm: 3 }} spacing="md">
        <Controller
          control={control}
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
                setValue('level2', '');
                setValue('level3', '');
              }}
            />
          )}
        />
        <Controller
          control={control}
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
                setValue('level3', '');
              }}
            />
          )}
        />
        <Controller
          control={control}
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
        <TextField
          name="address1"
          label="Address line 1"
          placeholder="Building and street"
          required
        />
        <TextField name="address2" label="Address line 2" placeholder="Floor, office, etc." />
        <TextField name="landmark" label="Landmark" />
        <TextField name="postalCode" label="Postal code" />
      </SimpleGrid>
    </>
  );
};
