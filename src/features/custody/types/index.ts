import { z } from 'zod';
import { makeNewOperationSchema } from '../utils/validation';

export type NewOperationFormData = z.infer<ReturnType<typeof makeNewOperationSchema>>;

// ── Enums ─────────────────────────────────────────────────────────────────────

export enum CustodyStatus {
  WITH_FINDER = 'WITH_FINDER',
  IN_CUSTODY = 'IN_CUSTODY',
  IN_TRANSIT = 'IN_TRANSIT',
  HANDED_OVER = 'HANDED_OVER',
  DISPOSED = 'DISPOSED',
}

export enum DocumentOperationStatus {
  DRAFT = 'DRAFT',
  SUBMITTED = 'SUBMITTED',
  APPROVED = 'APPROVED',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
  REJECTED = 'REJECTED',
}

export enum DocumentOperationItemStatus {
  PENDING = 'PENDING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  SKIPPED = 'SKIPPED',
}

export enum DocumentOperationTypeCode {
  RECEIPT = 'RECEIPT',
  TRANSFER_OUT = 'TRANSFER_OUT',
  TRANSFER_IN = 'TRANSFER_IN',
  REQUISITION = 'REQUISITION',
  HANDOVER = 'HANDOVER',
  DISPOSAL = 'DISPOSAL',
  RETURN = 'RETURN',
}
// ── Core types ────────────────────────────────────────────────────────────────

export interface DocumentOperationType {
  id: string;
  code: DocumentOperationTypeCode;
  prefix: string;
  name: string;
  description?: string | null;
  requiresCounterpartOrganization: boolean;
  requiresNotes: boolean;
  isHighPrivilege: boolean;
  isFinalOperation: boolean;
  requiresTargetArea: boolean;
  requiresItemAddresses: boolean;
  metadata?: Record<string, unknown> | null;
  voided: boolean;
  createdAt: string;
  updatedAt: string;
}

interface Named {
  id: string;
  name: string;
}

export interface DocumentOperationItem {
  id: string;
  status: DocumentOperationItemStatus;
  custodyStatusBefore: CustodyStatus | null;
  custodyStatusAfter: CustodyStatus | null;
  notes: string | null;
  createdAt: string;
  foundCase: {
    id: string;
    custodyStatus: CustodyStatus;
    case: { id: string; caseNumber: string; document: { type: Named } | null };
  };
}

interface OperationSummary {
  id: string;
  operationNumber: string;
  status: DocumentOperationStatus;
  operationType: Named & { code: DocumentOperationTypeCode };
  /** Who performs it. */
  organization: Named | null;
  /** The other organization involved. */
  counterpartOrganization: Named | null;
  createdAt: string;
  completedAt: string | null;
}

export interface DocumentOperation extends OperationSummary {
  notes: string | null;
  targetArea: string | null;
  createdBy: Named;
  responsiblePerson: Named | null;
  updatedAt: string;
  items: DocumentOperationItem[];
}

/** One step in a document's history: its own item only, and no staff names. */
export interface CustodyHistoryEntry extends OperationSummary {
  items: Pick<
    DocumentOperationItem,
    'id' | 'status' | 'custodyStatusBefore' | 'custodyStatusAfter'
  >[];
}

/** A document an operation can be started on, or one held here. */
export interface CustodyDocument {
  foundCaseId: string;
  caseId: string;
  caseNumber: string;
  documentType: string | null;
  /** Who holds it, or who sent it when it is on the way. */
  organization: Named | null;
}

// ── Payloads ──────────────────────────────────────────────────────────────────

export interface CreateOperationPayload {
  operationTypeId: string;
  foundCaseIds: string[];
  counterpartOrganizationId?: string;
  responsiblePersonId?: string;
  notes?: string;
}

export interface OperationReason {
  reasonCode: string;
  comment?: string;
}
