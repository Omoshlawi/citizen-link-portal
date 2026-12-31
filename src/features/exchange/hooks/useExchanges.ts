import useSWR from 'swr';
import { useOrganizationQuery } from '@/features/organization-context/hooks/useOrganizationQuery';
import {
  apiFetch,
  APIFetchResponse,
  constructUrl,
  httpClient,
  mutate,
  PaginatedData,
} from '@/lib/api';
import {
  ActiveExchangeState,
  Appointment,
  CaseLookup,
  DeliveryPolicy,
  DocumentExchange,
  ExchangeDirection,
  ExchangeStatus,
  ExchangeTarget,
  ExchangeVerification,
  VerificationStatus,
} from '../types';

export const useActiveExchange = (foundCaseId?: string) => {
  const { params: organization, ready } = useOrganizationQuery();
  const url =
    foundCaseId && ready
      ? constructUrl('/exchange', {
          ...organization,
          active: true,
          direction: ExchangeDirection.INBOUND,
          foundCaseId,
          v: 'custom:include(verifications)',
        })
      : null;

  const {
    data,
    error,
    isLoading,
    mutate: swrMutate,
  } = useSWR<
    APIFetchResponse<PaginatedData<DocumentExchange & { verifications: ExchangeVerification[] }>>
  >(url);

  const exchangeList = data?.data?.results ?? [];
  const activeExchange = exchangeList.find(
    (ex) => ex.status === ExchangeStatus.SCHEDULED || ex.status === ExchangeStatus.IN_PROGRESS
  );
  const pendingVerification = activeExchange?.verifications?.find(
    (v) => v.status === VerificationStatus.PENDING
  );

  const exchange: ActiveExchangeState = activeExchange
    ? {
        hasActiveExchange: true,
        exchangeId: activeExchange.id,
        exchangeNumber: activeExchange.exchangeNumber,
        status: activeExchange.status,
        scheduledAt: activeExchange.scheduledAt,
        expiresAt: pendingVerification?.expiresAt,
        attempts: pendingVerification?.attempts,
        maxAttempts: pendingVerification?.maxAttempts,
      }
    : { hasActiveExchange: false };

  return {
    exchange,
    hasActiveExchange: !!activeExchange,
    hasActiveVerification:
      !!activeExchange &&
      activeExchange.status === ExchangeStatus.IN_PROGRESS &&
      !!pendingVerification,
    isLoading,
    error,
    mutate: swrMutate,
  };
};

export const useDocumentExchanges = (foundCaseId?: string) => {
  const { params: organization, ready } = useOrganizationQuery();
  const url =
    foundCaseId && ready
      ? constructUrl('/exchange', {
          ...organization,
          foundCaseId,
          orderBy: '-createdAt',
          limit: 50,
          v: 'custom:include(organization,address,createdBy,completedBy,cancelledBy)',
        })
      : null;
  const {
    data,
    isLoading,
    error,
    mutate: swrMutate,
  } = useSWR<APIFetchResponse<PaginatedData<DocumentExchange>>>(url);
  return { exchanges: data?.data?.results ?? [], isLoading, error, mutate: swrMutate };
};

export const useDeliveryPolicy = () => {
  const { data, error, isLoading } = useSWR<APIFetchResponse<DeliveryPolicy>>(
    '/exchange/delivery-policy'
  );
  return { policy: data?.data ?? null, isLoading, error };
};

/** Who is due at the active organization, or coming for a document it holds. */
export const useAppointments = (params: Record<string, any> = {}, enabled = true) => {
  const { data, error, isLoading } = useSWR<APIFetchResponse<PaginatedData<Appointment>>>(
    enabled ? constructUrl('/exchange/appointments', params) : null
  );
  return {
    appointments: data?.data?.results ?? [],
    totalCount: data?.data?.totalCount ?? 0,
    error,
    isLoading,
  };
};

/** One document by its exact case, claim or exchange number, with what can be done right now. */
export const useCaseLookup = (number: string | null) => {
  const { data, error, isLoading } = useSWR<APIFetchResponse<CaseLookup>>(
    number ? constructUrl('/documents/cases/lookup', { number }) : null,
    null,
    // An unknown number stays unknown, so don't ask again by itself
    { shouldRetryOnError: false }
  );
  return { found: error ? undefined : data?.data, error, isLoading };
};

/** The API finds an inbound exchange by its document and an outbound one by its number. */
const targetQuery = ({ direction, foundCaseId, exchangeNumber }: ExchangeTarget) =>
  direction === ExchangeDirection.INBOUND
    ? { direction, foundCaseId }
    : { direction, exchangeNumber };

/** A code can move a document, so everything showing where it is reloads. */
const refresh = () => {
  ['/exchange', '/documents/cases', '/document-custody', '/claim'].forEach(mutate);
};

const post = async (url: string, data?: object) => {
  try {
    await apiFetch(url, { method: 'POST', data });
  } finally {
    // A refused code uses up an attempt, so reload then too
    refresh();
  }
};

export const useExchangeApi = () => ({
  /** Sends a new code to the finder or owner; an earlier one stops working. */
  issueCode: (target: ExchangeTarget) =>
    post(constructUrl('/exchange/issue-code', targetQuery(target))),

  verifyCode: (target: ExchangeTarget, code: string) =>
    post(constructUrl('/exchange/verify-code', targetQuery(target)), { code }),

  cancelCode: (target: ExchangeTarget, reason: string) =>
    post(constructUrl('/exchange/cancel-code', targetQuery(target)), { reason }),

  failDelivery: (exchangeNumber: string, reason: string) =>
    post(constructUrl('/exchange/fail-delivery', { exchangeNumber }), { reason }),

  downloadDeliveryLabel: async (exchangeNumber: string) => {
    const response = await httpClient.get(
      constructUrl('/api/exchange/delivery-label', { exchangeNumber }),
      { responseType: 'blob' }
    );
    const url = URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `label-${exchangeNumber}.pdf`;
    link.click();
    URL.revokeObjectURL(url);
  },
});
