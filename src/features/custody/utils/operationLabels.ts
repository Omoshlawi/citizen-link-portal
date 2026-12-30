import { CustodyAction } from '@/features/organization-context/hooks';
import { DocumentOperationTypeCode } from '../types';

/**
 * The operations staff start themselves and what their role must allow. Receiving from a finder
 * and handing over to an owner are missing: entering a handover code records those.
 */
export const OPERATION_ACTION: Partial<Record<DocumentOperationTypeCode, CustodyAction>> = {
  [DocumentOperationTypeCode.TRANSFER_OUT]: 'transfer-out',
  [DocumentOperationTypeCode.TRANSFER_IN]: 'transfer-in',
  [DocumentOperationTypeCode.REQUISITION]: 'request',
  [DocumentOperationTypeCode.RETURN]: 'return',
  [DocumentOperationTypeCode.DISPOSAL]: 'dispose',
};

/** What the other organization is to each operation. */
export const COUNTERPART: Partial<
  Record<DocumentOperationTypeCode, { label: string; description: string }>
> = {
  [DocumentOperationTypeCode.TRANSFER_OUT]: {
    label: 'Send to',
    description: 'The organization the documents are going to',
  },
  [DocumentOperationTypeCode.TRANSFER_IN]: {
    label: 'Received from',
    description: 'The organization that sent the documents',
  },
  [DocumentOperationTypeCode.REQUISITION]: {
    label: 'Request from',
    description: 'The organization holding the documents',
  },
};
