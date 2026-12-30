import React from 'react';
import { Controller } from 'react-hook-form';
import { Alert, Button, Group, ScrollArea, Stack, Textarea } from '@mantine/core';
import { TablerIcon } from '@/components';
import { useActiveOrganization } from '@/features/organization-context/hooks';
import { MemberSelect, OrganizationSelect } from '@/features/organizations/components';
import { CaseComboboxPicker } from '../components/CaseComboboxPicker';
import { OperationTypeHeader } from '../components/OperationTypeHeader';
import { CustodyDocument, DocumentOperationType, DocumentOperationTypeCode } from '../types';
import { COUNTERPART } from '../utils/operationLabels';
import { useNewOperationForm } from './useNewOperationForm';

interface NewOperationFormProps {
  operationType: DocumentOperationType;
  /** Already chosen, when started from a document rather than from the menu. */
  documents?: CustodyDocument[];
  onClose: () => void;
}

const NewOperationForm: React.FC<NewOperationFormProps> = ({
  operationType,
  documents,
  onClose,
}) => {
  const { form, foundCaseIds, labels, picker, addDocument, removeDocument, save } =
    useNewOperationForm({ operationType, documents, onClose });
  const { organizationId } = useActiveOrganization();
  const { isSubmitting, errors } = form.formState;
  const counterpart = COUNTERPART[operationType.code];

  return (
    <form
      onSubmit={save(true)}
      style={{ height: '100%', display: 'flex', flexDirection: 'column' }}
    >
      <ScrollArea flex={1} p="md">
        <Stack gap="md">
          <OperationTypeHeader opType={operationType} />

          {counterpart && (
            <Controller
              control={form.control}
              name="counterpartOrganizationId"
              render={({ field, fieldState }) => (
                <OrganizationSelect
                  label={counterpart.label}
                  description={counterpart.description}
                  value={field.value}
                  onChange={(value) => {
                    field.onChange(value);
                    // Documents found at the previous organization no longer apply
                    if (operationType.code !== DocumentOperationTypeCode.TRANSFER_OUT) {
                      form.setValue('foundCaseIds', []);
                    }
                  }}
                  excludeId={organizationId}
                  error={fieldState.error?.message}
                  required
                />
              )}
            />
          )}

          <CaseComboboxPicker
            selectedIds={foundCaseIds}
            labels={labels}
            options={picker.options}
            isLoading={picker.isLoading}
            search={picker.search}
            error={errors.foundCaseIds?.message}
            onSearchChange={picker.setSearch}
            onAdd={addDocument}
            onRemove={removeDocument}
            disabled={picker.disabled}
            placeholder={picker.placeholder}
          />

          <Controller
            control={form.control}
            name="responsiblePersonId"
            render={({ field, fieldState }) => (
              <MemberSelect
                label="Responsible person"
                description="Who carries the documents. Defaults to you."
                value={field.value}
                onChange={field.onChange}
                error={fieldState.error?.message}
              />
            )}
          />

          <Controller
            control={form.control}
            name="notes"
            render={({ field, fieldState }) => (
              <Textarea
                {...field}
                label="Notes"
                placeholder={
                  operationType.requiresNotes ? 'Explain why this is needed…' : 'Optional notes…'
                }
                error={fieldState.error?.message}
                autosize
                minRows={3}
                required={operationType.requiresNotes}
              />
            )}
          />

          {errors.root && (
            <Alert variant="light" color="red" icon={<TablerIcon name="alertTriangle" size={16} />}>
              {errors.root.message}
            </Alert>
          )}
        </Stack>
      </ScrollArea>

      <Group gap={1} px="md" pb="md">
        <Button
          flex={1}
          variant="default"
          radius={0}
          onClick={() => void save(false)()}
          disabled={isSubmitting}
        >
          Save as draft
        </Button>
        <Button flex={1} radius={0} type="submit" loading={isSubmitting}>
          {operationType.isHighPrivilege ? 'Send for approval' : 'Carry out now'}
        </Button>
      </Group>
    </form>
  );
};

export default NewOperationForm;
