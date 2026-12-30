import { useState } from 'react';
import { useDebouncedValue } from '@mantine/hooks';
import { useCustodyCandidates } from '../hooks/useCustody';
import { CustodyDocument, DocumentOperationTypeCode } from '../types';

type DocumentPickerOptions = {
  operation: DocumentOperationTypeCode;
  counterpartOrganizationId?: string | null;
  /** Documents already chosen, so they aren't offered again. */
  chosenIds: string[];
};

/** Searches the documents an operation can be started on. */
export const useDocumentPicker = ({
  operation,
  counterpartOrganizationId,
  chosenIds,
}: DocumentPickerOptions) => {
  const [search, setSearch] = useState('');
  const [debounced] = useDebouncedValue(search.trim(), 300);

  const isTransferOut = operation === DocumentOperationTypeCode.TRANSFER_OUT;
  // These documents are elsewhere, so the other organization narrows them down first
  const needsCounterpart =
    operation === DocumentOperationTypeCode.TRANSFER_IN ||
    operation === DocumentOperationTypeCode.REQUISITION;
  // Another organization's documents are never listed, only found by full number
  const needsFullNumber = operation === DocumentOperationTypeCode.REQUISITION;
  const waitingForCounterpart = needsCounterpart && !counterpartOrganizationId;

  const { documents, isLoading, error } = useCustodyCandidates(
    {
      operation,
      limit: 20,
      search: debounced || undefined,
      // Sending somewhere doesn't limit which of our documents can go
      counterpartOrganizationId: (!isTransferOut && counterpartOrganizationId) || undefined,
    },
    !waitingForCounterpart && (!needsFullNumber || Boolean(debounced))
  );

  const placeholder = waitingForCounterpart
    ? 'Choose the other organization first'
    : needsFullNumber
      ? 'Type the full case number…'
      : 'Search by case number…';

  return {
    search,
    setSearch,
    options: documents.filter(({ foundCaseId }) => !chosenIds.includes(foundCaseId)),
    isLoading,
    error,
    disabled: waitingForCounterpart,
    placeholder,
  };
};

export const documentLabel = ({ caseNumber, documentType }: CustodyDocument) =>
  `${caseNumber} · ${documentType ?? 'Document'}`;
