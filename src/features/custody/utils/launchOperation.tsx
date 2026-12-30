import { launchWorkspace } from '@/components/Workspace';
import NewOperationForm from '../forms/NewOperationForm';
import { CustodyDocument, DocumentOperationType } from '../types';

/** Opens the operation form beside the page, optionally with documents already chosen. */
export const launchOperation = (
  operationType: DocumentOperationType,
  documents?: CustodyDocument[]
) => {
  const close = launchWorkspace(
    <NewOperationForm
      operationType={operationType}
      documents={documents}
      onClose={() => close()}
    />,
    { title: operationType.name }
  );
};
