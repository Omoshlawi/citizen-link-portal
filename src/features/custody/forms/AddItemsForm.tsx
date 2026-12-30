import React, { useState } from 'react';
import { Alert, Button, Group, Stack, Text } from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import { TablerIcon } from '@/components';
import { handleApiErrors } from '@/lib/api';
import { CaseComboboxPicker } from '../components/CaseComboboxPicker';
import { addOperationItem } from '../hooks/useCustody';
import { DocumentOperation } from '../types';
import { useDocumentPicker } from './useDocumentPicker';

interface AddItemsFormProps {
  operation: DocumentOperation;
  onClose: () => void;
}

const AddItemsForm: React.FC<AddItemsFormProps> = ({ operation, onClose }) => {
  const [chosen, setChosen] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const chosenIds = Object.keys(chosen);

  const picker = useDocumentPicker({
    operation: operation.operationType.code,
    counterpartOrganizationId: operation.counterpartOrganization?.id,
    chosenIds: [...operation.items.map((item) => item.foundCase.id), ...chosenIds],
  });

  const remove = (foundCaseId: string) => setChosen(({ [foundCaseId]: _removed, ...rest }) => rest);

  const handleSubmit = async () => {
    setError(null);
    setIsLoading(true);
    try {
      for (const foundCaseId of chosenIds) {
        await addOperationItem(operation.id, foundCaseId);
        // Taken off as it is saved, so trying again after an error doesn't repeat it
        remove(foundCaseId);
      }
      showNotification({
        title: 'Documents added',
        message: `${chosenIds.length} document(s) added to ${operation.operationNumber}.`,
        color: 'teal',
      });
      onClose();
    } catch (err) {
      setError(handleApiErrors(err).detail ?? 'Failed to add documents.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Stack p="md" h="100%" justify="space-between">
      <Stack gap="md">
        <Text size="sm" c="dimmed">
          Add more documents to this draft.
        </Text>
        <CaseComboboxPicker
          selectedIds={chosenIds}
          labels={chosen}
          options={picker.options}
          isLoading={picker.isLoading}
          search={picker.search}
          onSearchChange={picker.setSearch}
          onAdd={(foundCaseId, label) => {
            setChosen((prev) => ({ ...prev, [foundCaseId]: label }));
            picker.setSearch('');
          }}
          onRemove={remove}
          disabled={picker.disabled}
          placeholder={picker.placeholder}
        />
        {error && (
          <Alert variant="light" color="red" icon={<TablerIcon name="alertTriangle" size={16} />}>
            {error}
          </Alert>
        )}
      </Stack>
      <Group gap={1}>
        <Button flex={1} variant="default" radius={0} onClick={onClose} disabled={isLoading}>
          Cancel
        </Button>
        <Button
          flex={1}
          radius={0}
          loading={isLoading}
          disabled={chosenIds.length === 0}
          onClick={handleSubmit}
        >
          Add documents
        </Button>
      </Group>
    </Stack>
  );
};

export default AddItemsForm;
