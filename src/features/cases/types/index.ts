import { User } from 'better-auth';
import { z } from 'zod';
import { ExchangeStatus } from '@/features/exchange';
import {
  CaseDocumentSchema,
  FoundDocumentCaseSchema,
  LostDocumentCaseSchema,
  UpdateCaseDetailsSchema,
  WalkInSchema,
} from '../utils';

export interface DocumentCase {
  id: string;
  caseNumber: string;
  userId: string;
  user?: User;
  level1: string;
  level2?: string | null;
  level3?: string | null;
  place?: string | null;
  extractions?: AIExtraction[];
  eventDate: string;
  tags: string[];
  description?: string;
  createdAt: string;
  updatedAt: string;
  voided: boolean;
  anonymizedAt?: string | null;
  lostDocumentCase?: LostDocumentCase;
  foundDocumentCase?: FoundDocumentCase;
  document?: Document;
}

/** What to tell the person asking about their lost report. */
export type LostCaseStage = 'NOT_SUBMITTED' | 'SEARCHING' | 'MATCHED' | 'CLAIMED' | 'RETURNED';

/** A citizen's lost report as staff find it. */
export interface LostReport extends DocumentCase {
  progress: { stage: LostCaseStage; heldBy: { id: string; name: string } | null };
}

export enum CaseType {
  FOUND = 'FOUND',
  LOST = 'LOST',
}

export enum LostDocumentCaseStatus {
  DRAFT = 'DRAFT', // When the lost case is in draft status
  SUBMITTED = 'SUBMITTED', // When user submit lost document info
  COMPLETED = 'COMPLETED', // When the document is reunited with the owner
}

export enum FoundDocumentCaseStatus {
  DRAFT = 'DRAFT', // When the document is in draft status
  SUBMITTED = 'SUBMITTED', // When the document is submitted by the user to an organization
  VERIFIED = 'VERIFIED', // When the document is verified by the admin
  REJECTED = 'REJECTED', // When the document is rejected by the admin
  COMPLETED = 'COMPLETED', // When the document is reunited with the owner
}

export interface ImageAnalysisResult {
  index: number;
  imageType: string;
  quality: number;
  readability: number;
  focus: number;
  lighting: number;
  tamperingDetected: boolean;
  warnings: string[];
  usableForExtraction: boolean;
}

export interface ConfidenceScore {
  serialNumber: number;
  documentNumber: number;
  batchNumber: number;
  issuer: number;
  fullName: number;
  dateOfBirth: number;
  placeOfBirth: number;
  placeOfIssue: number;
  gender: number;
  note: number;
  typeId: number;
  issuanceDate: number;
  expiryDate: number;
  additionalFields: Array<{
    fieldName: string;
    nameScore: number;
    fieldValue: string;
    valueScore: number;
  }>;
}

export interface LostDocumentCase {
  id: string;
  caseId: string;
  case?: DocumentCase;
  status: LostDocumentCaseStatus;
  auto?: boolean;
  createdAt: string;
  updatedAt: string;
  voided: boolean;
}
export interface FoundDocumentCase {
  id: string;
  caseId: string;
  case?: DocumentCase;
  status: FoundDocumentCaseStatus;
  custodyStatus?: CustodyStatus;
  exchanges?: Array<{ status: ExchangeStatus; scheduledAt: string }>;
  /** Who holds it now; nobody while it is with the finder or on the way. */
  currentOrganizationId?: string | null;
  currentOrganization?: { id: string; name: string } | null;
  /** FINDER_APP: the reporter is the finder. WALK_IN: staff took it in at the counter; no finder recorded. */
  source?: FoundCaseSource;
  /** WALK_IN: where the document was handed in. */
  intakeOrganization?: { id: string; name: string } | null;
  createdAt: string;
  updatedAt: string;
  pointAwarded: number;
  voided: boolean;
}

export enum FoundCaseSource {
  FINDER_APP = 'FINDER_APP',
  WALK_IN = 'WALK_IN',
}
export interface DocumentField {
  id: string;
  documentId: string;
  document?: Document;
  fieldName: string;
  fieldValue: string;
  createdAt: string;
  updatedAt: string;
}

export interface AddressComponent {
  type: string;
  value: string;
}

export interface Document {
  id: string;
  caseId: string;
  case?: DocumentCase;
  serialNumber?: string;
  documentNumber?: string;
  batchNumber?: string;
  dateOfBirth?: string;
  placeOfBirth?: string;
  gender?: 'Male' | 'Female' | 'Unknown';
  nationality?: string;
  bloodGroup?: string;
  placeOfIssue?: string;
  note?: string;
  issuer: string;
  fullName?: string;
  surname: string;
  givenNames: string[];
  typeId: string;
  reportId: string;
  issuanceDate: string;
  expiryDate: string;
  createdAt: string;
  voided: boolean;
  type: Type;
  images: DocumentImage[];
  additionalFields?: DocumentField[];
  addressRaw?: string;
  addressCountry?: string;
  addressComponents?: AddressComponent[];
  photoPresent?: boolean;
  fingerprintPresent?: boolean;
  signaturePresent?: boolean;
  isExpired?: boolean;
}

export interface DocumentImage {
  id: string;
  url: string;
  documentId: string;
}

export interface Type {
  id: string;
  name: string;
  description: string;
  icon: string;
  createdAt: string;
  updatedAt: string;
  isActive: boolean;
  replacementInstructions: string;
  averageReplacementCost: number;
  requiredVerification: string;
  voided: boolean;
}

export interface AiInteraction {
  id: string;
  userId: string;
  interactionType: string;
  aiModel: string;
  modelVersion: string;
  entityType: string;
  entityId?: string;
  prompt: string;
  response: string;
  tokenUsage: TokenUsage;
  processingTime?: string;
  estimatedCost?: string;
  success: boolean;
  errorMessage?: string;
  retryCount: number;
  createdAt: string;
}

export interface TokenUsage {
  totalTokenCount: number;
  promptTokenCount: number;
  candidatesTokenCount: number;
}

export enum ExtractionStatus {
  PENDING = 'PENDING',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
}

export enum ExtractionResolutionType {
  RESUBMIT_IMAGE = 'RESUBMIT_IMAGE',
  SUBMIT_NEW_CASE = 'SUBMIT_NEW_CASE',
  STAFF_HANDLING = 'STAFF_HANDLING',
}

export enum CustodyStatus {
  WITH_FINDER = 'WITH_FINDER',
  IN_CUSTODY = 'IN_CUSTODY',
  IN_TRANSIT = 'IN_TRANSIT',
  HANDED_OVER = 'HANDED_OVER',
  DISPOSED = 'DISPOSED',
}

export interface AIExtraction {
  id: string;
  docaiJobId?: string;
  extractionStatus: ExtractionStatus;
  currentStep: 'VISION' | 'STRUCTURE' | null;
  ocrConfidence?: number;
  extractionConfidence?: number;
  documentTypeCode?: string;
  warnings?: string[];
  failureReason?: string;
  extractionResult?: Record<string, unknown>;
  resolutionType?: ExtractionResolutionType;
  resolutionMessage?: string;
  resolvedById?: string;
  createdAt: string;
}

/** One LLM call's metrics, as recorded by docai. */
export interface DocaiUsageCall {
  call: number;
  input_tokens: number;
  output_tokens: number;
  latency_ms: number;
}

/**
 * Per-stage token/model usage, proxied verbatim from docai's UsageSummary.to_dict()
 * (citizen-link-docai/app/models/pipeline.py). Snake_case because it is docai's shape,
 * not ours — keep it in step with that file. Fields are optional: stages predating a
 * field, or with no LLM call at all, simply omit it.
 */
export interface DocaiStageUsage {
  model?: string;
  provider?: string;
  calls?: DocaiUsageCall[];
  total_input_tokens?: number;
  total_output_tokens?: number;
  total_latency_ms?: number;
  estimated_cost_usd?: number | null;
}

export interface DocaiStage {
  stage_id: string;
  stage: string;
  status: string;
  error: string | null;
  usage: DocaiStageUsage | null;
  started_at: string | null;
  completed_at: string;
  conversations: DocaiConversation[];
}

export interface DocaiConversation {
  conversation_id: string;
  round: number;
  page: number | null;
  role: string;
  content: string;
  success: boolean | null;
  created_at: string;
}

export interface DocaiJobStages {
  job_id: string;
  job_type: string;
  job_status: string;
  stages: DocaiStage[];
}

export interface AdditionalField {
  fieldName: string;
  fieldValue: string;
}

export interface SecurityQuestion {
  question: string;
  answer: string;
}

export type FoundDocumentCaseFormData = z.infer<typeof FoundDocumentCaseSchema>;
export type WalkInFormData = z.infer<typeof WalkInSchema>;
export type UpdateCaseDetailsFormData = z.infer<typeof UpdateCaseDetailsSchema>;

export type LostDocumentCaseFormData = z.infer<typeof LostDocumentCaseSchema>;
export type CaseDocumentFormData = z.infer<typeof CaseDocumentSchema>;
