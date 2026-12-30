import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { showNotification } from '@mantine/notifications';
import { authClient, handleApiErrors } from '@/lib/api';
import { createOperation, executeOperation, submitOperation } from '../hooks/useCustody';
import { CustodyDocument, DocumentOperationType, NewOperationFormData } from '../types';
import { makeNewOperationSchema } from '../utils/validation';
import { documentLabel, useDocumentPicker } from './useDocumentPicker';

interface UseNewOperationFormOptions {
  operationType: DocumentOperationType;
  documents?: CustodyDocument[];
  onClose: () => void;
}

export const useNewOperationForm = ({
  operationType,
  documents = [],
  onClose,
}: UseNewOperationFormOptions) => {
  const { data: session } = authClient.useSession();
  const [labels, setLabels] = useState<Record<string, string>>(() =>
    Object.fromEntries(documents.map((d) => [d.foundCaseId, documentLabel(d)]))
  );

  const form = useForm<NewOperationFormData>({
    defaultValues: {
      foundCaseIds: documents.map((d) => d.foundCaseId),
      counterpartOrganizationId: null,
      responsiblePersonId: session?.user?.id ?? null,
      notes: '',
    },
    resolver: zodResolver(makeNewOperationSchema(operationType)),
    mode: 'onTouched',
  });

  const foundCaseIds = form.watch('foundCaseIds');
  const picker = useDocumentPicker({
    operation: operationType.code,
    counterpartOrganizationId: form.watch('counterpartOrganizationId'),
    chosenIds: foundCaseIds,
  });

  const addDocument = (foundCaseId: string, label: string) => {
    form.setValue('foundCaseIds', [...foundCaseIds, foundCaseId], { shouldValidate: true });
    setLabels((prev) => ({ ...prev, [foundCaseId]: label }));
    picker.setSearch('');
  };

  const removeDocument = (foundCaseId: string) =>
    form.setValue(
      'foundCaseIds',
      foundCaseIds.filter((id) => id !== foundCaseId),
      { shouldValidate: true }
    );

  /** Saves a draft; when `finish` is set, also carries it out, or sends it for approval. */
  const save = (finish: boolean) =>
    form.handleSubmit(async (data) => {
      let number: string;
      let id: string;
      try {
        const created = await createOperation({
          operationTypeId: operationType.id,
          foundCaseIds: data.foundCaseIds,
          counterpartOrganizationId: data.counterpartOrganizationId ?? undefined,
          responsiblePersonId: data.responsiblePersonId ?? undefined,
          notes: data.notes.trim() || undefined,
        });
        ({ id, operationNumber: number } = created);
      } catch (error) {
        const { detail, ...fields } = handleApiErrors<NewOperationFormData>(error);
        if (detail) {
          form.setError('root', { message: detail });
        }
        Object.entries(fields).forEach(([key, message]) =>
          form.setError(key as keyof NewOperationFormData, { message: String(message) })
        );
        return;
      }

      if (!finish) {
        showNotification({ title: 'Draft saved', message: number, color: 'teal' });
        onClose();
        return;
      }
      try {
        await (operationType.isHighPrivilege ? submitOperation(id) : executeOperation(id));
        showNotification({
          title: operationType.isHighPrivilege ? 'Sent for approval' : 'Done',
          message: operationType.isHighPrivilege
            ? `A colleague must approve ${number} before it is carried out.`
            : `${number}: ${operationType.name}, ${data.foundCaseIds.length} document(s).`,
          color: 'teal',
        });
      } catch (error) {
        showNotification({
          title: `${number} was saved as a draft`,
          message: `It could not be completed: ${handleApiErrors(error).detail}`,
          color: 'orange',
        });
      }
      onClose();
    });

  return { form, foundCaseIds, labels, picker, addDocument, removeDocument, save };
};
