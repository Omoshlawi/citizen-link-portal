import { apiFetch, APIFetchResponse, constructUrl, mutate, PaginatedData, useApi } from '@/lib/api';
import {
  CreateOperationPayload,
  CustodyDocument,
  CustodyHistoryEntry,
  DocumentOperation,
  DocumentOperationType,
  OperationReason,
} from '../types';

const CUSTODY_KEY = '/document-custody';
const OPERATIONS_KEY = `${CUSTODY_KEY}/operations`;

// ── Lifecycle: list + single ──────────────────────────────────────────────────

export const useDocumentOperations = (params: Record<string, any> = {}) => {
  const url = constructUrl(OPERATIONS_KEY, params);
  const {
    data,
    error,
    isLoading,
    mutate: swrMutate,
  } = useApi<APIFetchResponse<PaginatedData<DocumentOperation>>>(url);
  return {
    operations: data?.data?.results ?? [],
    totalCount: data?.data?.totalCount ?? 0,
    currentPage: data?.data?.currentPage ?? 1,
    pageSize: data?.data?.pageSize ?? 20,
    isLoading,
    error,
    mutate: swrMutate,
  };
};

// ── Lifecycle: mutations ──────────────────────────────────────────────────────

export const createOperation = async (payload: CreateOperationPayload) => {
  const result = await apiFetch<DocumentOperation>(OPERATIONS_KEY, {
    method: 'POST',
    data: payload,
  });
  mutate(CUSTODY_KEY);
  return result.data;
};

export const addOperationItem = async (id: string, foundCaseId: string, notes?: string) => {
  const result = await apiFetch<DocumentOperation>(`${OPERATIONS_KEY}/${id}/items`, {
    method: 'POST',
    data: { foundCaseId, notes },
  });
  mutate(CUSTODY_KEY);
  return result.data;
};

export const removeOperationItem = async (id: string, itemId: string) => {
  const result = await apiFetch<DocumentOperation>(`${OPERATIONS_KEY}/${id}/items/${itemId}`, {
    method: 'DELETE',
  });
  mutate(CUSTODY_KEY);
  return result.data;
};

export const skipOperationItem = async (id: string, itemId: string, comment?: string) => {
  const result = await apiFetch<DocumentOperation>(`${OPERATIONS_KEY}/${id}/items/${itemId}/skip`, {
    method: 'POST',
    data: { comment },
  });
  mutate(CUSTODY_KEY);
  return result.data;
};

export const submitOperation = async (id: string) => {
  const result = await apiFetch<DocumentOperation>(`${OPERATIONS_KEY}/${id}/submit`, {
    method: 'POST',
  });
  mutate(CUSTODY_KEY);
  return result.data;
};

export const approveOperation = async (id: string) => {
  const result = await apiFetch<DocumentOperation>(`${OPERATIONS_KEY}/${id}/approve`, {
    method: 'POST',
  });
  mutate(CUSTODY_KEY);
  return result.data;
};

export const rejectOperation = async (id: string, data: OperationReason) => {
  const result = await apiFetch<DocumentOperation>(`${OPERATIONS_KEY}/${id}/reject`, {
    method: 'POST',
    data,
  });
  mutate(CUSTODY_KEY);
  return result.data;
};

export const executeOperation = async (id: string) => {
  const result = await apiFetch<DocumentOperation>(`${OPERATIONS_KEY}/${id}/execute`, {
    method: 'POST',
  });
  mutate(CUSTODY_KEY);
  return result.data;
};

export const cancelOperation = async (id: string, data: OperationReason) => {
  const result = await apiFetch<DocumentOperation>(`${OPERATIONS_KEY}/${id}/cancel`, {
    method: 'POST',
    data,
  });
  mutate(CUSTODY_KEY);
  return result.data;
};

// ── Per-case history (case Custody tab) ──────────────────────────────────────

export const useCustodyHistory = (foundCaseId?: string, params: Record<string, any> = {}) => {
  const url = constructUrl(`/document-custody/${foundCaseId}/history`, params);
  const {
    data,
    error,
    isLoading,
    mutate: swrMutate,
  } = useApi<APIFetchResponse<PaginatedData<CustodyHistoryEntry>>>(foundCaseId ? url : null);
  return {
    operations: data?.data?.results ?? [],
    totalCount: data?.data?.totalCount ?? 0,
    currentPage: data?.data?.currentPage ?? 1,
    pageSize: data?.data?.pageSize ?? 20,
    isLoading,
    error,
    mutate: swrMutate,
  };
};

// ── Documents: held here, and what an operation can be started on ────────────

const useCustodyDocuments = (url: string | null) => {
  const { data, error, isLoading } = useApi<APIFetchResponse<PaginatedData<CustodyDocument>>>(url);
  return {
    documents: data?.data?.results ?? [],
    totalCount: data?.data?.totalCount ?? 0,
    error,
    isLoading,
  };
};

export const useHeldDocuments = (params: Record<string, any> = {}, enabled = true) =>
  useCustodyDocuments(enabled ? constructUrl(`${CUSTODY_KEY}/documents`, params) : null);

export const useCustodyCandidates = (params: Record<string, any>, enabled = true) =>
  useCustodyDocuments(enabled ? constructUrl(`${CUSTODY_KEY}/candidates`, params) : null);

// ── Document Operation Types ──────────────────────────────────────────────────

export const useDocumentOperationTypes = (params: Record<string, any> = {}) => {
  const url = constructUrl('/document-operation-types', params);
  const {
    data,
    error,
    isLoading,
    mutate: swrMutate,
  } = useApi<APIFetchResponse<PaginatedData<DocumentOperationType>>>(url);
  return {
    operationTypes: data?.data?.results ?? [],
    totalCount: data?.data?.totalCount ?? 0,
    isLoading,
    error,
    mutate: swrMutate,
  };
};

export const createDocumentOperationType = async (payload: Partial<DocumentOperationType>) => {
  const result = await apiFetch<DocumentOperationType>('/document-operation-types', {
    method: 'POST',
    data: payload,
  });
  mutate('/document-operation-types');
  return result.data;
};

export const updateDocumentOperationType = async (
  id: string,
  payload: Partial<DocumentOperationType>
) => {
  const result = await apiFetch<DocumentOperationType>(`/document-operation-types/${id}`, {
    method: 'PATCH',
    data: payload,
  });
  mutate('/document-operation-types');
  return result.data;
};

export const deleteDocumentOperationType = async (id: string) => {
  await apiFetch(`/document-operation-types/${id}`, { method: 'DELETE' });
  mutate('/document-operation-types');
};
