export enum ExchangeDirection {
  INBOUND = 'INBOUND',
  OUTBOUND = 'OUTBOUND',
}

export enum ExchangeMethod {
  FINDER_DROPOFF = 'FINDER_DROPOFF',
  AGENT_PICKUP = 'AGENT_PICKUP',
  OWNER_PICKUP = 'OWNER_PICKUP',
  INHOUSE_DELIVERY = 'INHOUSE_DELIVERY',
  COURIER_DELIVERY = 'COURIER_DELIVERY',
}

export const EXCHANGE_METHOD_LABEL: Record<ExchangeMethod, string> = {
  [ExchangeMethod.FINDER_DROPOFF]: 'Finder drop-off',
  [ExchangeMethod.AGENT_PICKUP]: 'Agent pickup',
  [ExchangeMethod.OWNER_PICKUP]: 'Owner pickup',
  [ExchangeMethod.INHOUSE_DELIVERY]: 'In-house delivery',
  [ExchangeMethod.COURIER_DELIVERY]: 'Courier delivery',
};

export enum ExchangeStatus {
  SCHEDULED = 'SCHEDULED',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  CANCELLED = 'CANCELLED',
}

export enum VerificationStatus {
  PENDING = 'PENDING',
  CONFIRMED = 'CONFIRMED',
  EXPIRED = 'EXPIRED',
  CANCELLED = 'CANCELLED',
}

export interface ExchangeVerification {
  id: string;
  exchangeId: string;
  status: VerificationStatus;
  expiresAt: string;
  attempts: number;
  maxAttempts: number;
  createdAt: string;
  updatedAt: string;
}

export interface ExchangeUser {
  id: string;
  name: string;
}

export interface ExchangeAddress {
  id: string;
  address1: string;
  level1: string;
  level2?: string | null;
  level3?: string | null;
}

export enum DeliveryZone {
  LOCAL = 'LOCAL',
  COUNTY = 'COUNTY',
  NATIONAL = 'NATIONAL',
}

export interface DeliveryZoneFee {
  zone: DeliveryZone;
  amount: number;
  currency: string;
}

export interface DeliveryPolicy {
  maxAttempts: number;
  feeNonRefundable: boolean;
  retryFreeUntilAttempt: number;
  fallbackMethod: 'OWNER_PICKUP';
  fees: DeliveryZoneFee[];
}

export interface DocumentExchange {
  id: string;
  exchangeNumber: string;
  direction: ExchangeDirection;
  method: ExchangeMethod;
  status: ExchangeStatus;
  foundCaseId: string;
  claimId?: string | null;
  organizationId?: string | null;
  addressId?: string | null;
  scheduledAt: string;
  completedAt?: string | null;
  cancelReason?: string | null;
  cancelledById?: string | null;
  createdById: string;
  completedById?: string | null;
  deliveryZone?: DeliveryZone | null;
  addressSnapshot?: Record<string, string> | null;
  courierProvider?: string | null;
  trackingNumber?: string | null;
  createdAt: string;
  updatedAt: string;
  verifications?: ExchangeVerification[];
  organization?: { id: string; name: string } | null;
  address?: ExchangeAddress | null;
  createdBy?: ExchangeUser | null;
  completedBy?: ExchangeUser | null;
  cancelledBy?: ExchangeUser | null;
}

export interface ActiveExchangeState {
  hasActiveExchange: boolean;
  exchangeId?: string;
  exchangeNumber?: string;
  status?: ExchangeStatus;
  scheduledAt?: string;
  expiresAt?: string;
  attempts?: number;
  maxAttempts?: number;
}

/** What finds an exchange when working with its code. */
export interface ExchangeTarget {
  direction: ExchangeDirection;
  foundCaseId: string;
  exchangeNumber: string;
}

export interface Appointment extends ExchangeTarget {
  method: ExchangeMethod;
  status: ExchangeStatus;
  scheduledAt: string;
  caseNumber: string;
  documentType: string | null;
}

export type CodeAction = 'ISSUE_CODE' | 'RESEND_CODE' | 'ENTER_CODE' | 'REVOKE_CODE';

/** What staff see for a number: names and numbers masked, and only what they can do now. */
export interface CaseLookup {
  foundCaseId: string;
  caseNumber: string;
  documentType: string | null;
  maskedName: string | null;
  maskedNumber: string | null;
  status: string;
  custodyStatus: string;
  exchange: {
    exchangeNumber: string;
    direction: ExchangeDirection;
    method: ExchangeMethod;
    status: ExchangeStatus;
    codeExpiresAt: string | null;
    attemptsLeft: number | null;
  } | null;
  actions: CodeAction[];
  paymentRequired: boolean;
}
