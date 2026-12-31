import dayjs from 'dayjs';
import { useOrganizationQuery } from '@/features/organization-context/hooks/useOrganizationQuery';
import { StatusTransitionReasonFormData } from '@/features/status-transitions/types';
import { apiFetch, APIFetchResponse, constructUrl, mutate, PaginatedData, useApi } from '@/lib/api';
import {
  CaseDocumentFormData,
  CaseType,
  DocumentCase,
  DocumentImage,
  ExtractionStatus,
  FoundDocumentCaseFormData,
  LostReport,
  WalkInFormData,
} from '../types';

export const useDocumentCases = (params: Record<string, any> = {}) => {
  const { params: organization, ready } = useOrganizationQuery();
  const url = constructUrl(`/documents/cases`, { ...organization, ...params });
  const { data, error, mutate, isLoading } = useApi<APIFetchResponse<PaginatedData<DocumentCase>>>(
    ready ? url : null
  );
  return {
    reports: data?.data?.results ?? [],
    totalCount: data?.data?.totalCount ?? 0,
    currentPage: data?.data?.currentPage ?? 1,
    pageSize: data?.data?.pageSize ?? 12,
    isLoading,
    error,
    mutate,
  };
};
export const useDocumentCase = (reportId?: string) => {
  const { params: organization, ready } = useOrganizationQuery();
  const url = constructUrl(`/documents/cases/${reportId}`, {
    ...organization,
    v: 'custom:include(foundDocumentCase:include(currentOrganization,intakeOrganization),lostDocumentCase,document:include(type, images),document:include(additionalFields),extractions)',
  });
  const { data, error, mutate, isLoading } = useApi<APIFetchResponse<DocumentCase>>(
    reportId && ready ? url : null,
    undefined,
    {
      refreshInterval: (latest) => {
        const status = latest?.data?.extractions
          ?.slice()
          .sort(
            (a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          )[0]?.extractionStatus;
        return status === ExtractionStatus.PENDING || status === ExtractionStatus.IN_PROGRESS
          ? 3000
          : 0;
      },
    }
  );
  return {
    report: data?.data,
    isLoading,
    error,
    mutate,
  };
};

export interface CaseTimelineEvent {
  key: string;
  timestamp: string | null;
  status: 'done' | 'active' | 'pending';
}

/** Lost reports with exactly these details. Asks nothing until there is something to search for. */
export const useLostReportSearch = (search: string | null, documentType: string | null) => {
  const { params: organization, ready } = useOrganizationQuery();
  const { data, error, isLoading } = useApi<APIFetchResponse<{ results: LostReport[] }>>(
    search && ready
      ? constructUrl('/documents/cases/lost/search', {
          ...organization,
          search,
          documentType: documentType ?? undefined,
        })
      : null
  );
  return { reports: data?.data?.results ?? [], isLoading, error };
};

export const useLostReport = (reportId?: string) => {
  const { params: organization, ready } = useOrganizationQuery();
  const { data, error, isLoading } = useApi<APIFetchResponse<LostReport>>(
    reportId && ready ? constructUrl(`/documents/cases/lost/${reportId}`, organization) : null
  );
  return { report: data?.data, isLoading, error };
};

export const useDocumentCaseTimeline = (caseId: string | undefined, reportType: CaseType) => {
  const { params: organization, ready } = useOrganizationQuery();
  const { data, error, isLoading } = useApi<APIFetchResponse<{ events: CaseTimelineEvent[] }>>(
    caseId && ready
      ? constructUrl(
          `/documents/cases/${reportType === CaseType.LOST ? 'lost/' : ''}${caseId}/timeline`,
          organization
        )
      : null
  );
  return {
    events: data?.data?.events ?? [],
    isLoading,
    error,
  };
};

export const createFoundDocumentCase = async (payload: FoundDocumentCaseFormData) => {
  const foundDocumentCase = await apiFetch<DocumentCase>('/documents/cases/found', {
    method: 'POST',
    data: { ...payload, eventDate: dayjs(payload?.eventDate).format('YYYY-MM-DD') },
  });
  mutate('/documents/cases');
  return foundDocumentCase.data;
};

export const receiveWalkIn = async (payload: WalkInFormData) => {
  const intakeCase = await apiFetch<{ id: string; caseNumber: string }>(
    '/documents/cases/found/intake',
    {
      method: 'POST',
      data: { ...payload, eventDate: dayjs(payload?.eventDate).format('YYYY-MM-DD') },
    }
  );
  mutate('/documents/cases');
  mutate('/document-custody');
  return intakeCase.data;
};

export const updateFoundDocumentCase = async (
  caseId: string,
  payload: FoundDocumentCaseFormData
) => {
  const foundDocumentCase = await apiFetch<DocumentCase>(`/documents/cases/${caseId}`, {
    method: 'PATCH',
    data: { ...payload, eventDate: dayjs(payload?.eventDate).format('YYYY-MM-DD') },
  });
  mutate('/documents/cases');
  return foundDocumentCase.data;
};

export const deleteDocumentCase = async (caseId: string, purge: boolean = false) => {
  const documentCase = await apiFetch<DocumentCase>(`/documents/cases/${caseId}`, {
    method: 'DELETE',
    params: { purge },
  });
  mutate('/documents/cases');
  return documentCase.data;
};

export const restoreDocumentCase = async (caseId: string) => {
  const documentCase = await apiFetch<DocumentCase>(`/documents/cases/${caseId}/restore`, {
    method: 'POST',
  });
  mutate('/documents/cases');
  return documentCase.data;
};

const uploadDocumentImage = async (
  caseId: string,
  documentId: string,
  data: { images: Array<string> }
) => {
  const images = await apiFetch<{ images: Array<DocumentImage> }>(
    `/documents/cases/${caseId}/documents/${documentId}/images`,
    { method: 'POST', data }
  );
  mutate(`/documents/cases`);
  return images.data.images ?? [];
};

const anonymizeCase = async (caseId: string) => {
  const result = await apiFetch<DocumentCase>(`/documents/cases/${caseId}/anonymize`, {
    method: 'POST',
  });
  mutate('/documents/cases');
  return result.data;
};

export const useDocumentCaseApi = () => {
  const { params } = useOrganizationQuery();

  const updateCaseDocument = async (
    caseId: string,
    documentId: string,
    payload: CaseDocumentFormData
  ) => {
    const documentCase = await apiFetch<DocumentCase>(
      `/documents/cases/${caseId}/documents/${documentId}`,
      {
        method: 'PATCH',
        params,
        data: {
          ...payload,
          dateOfBirth: payload?.dateOfBirth
            ? dayjs(payload?.dateOfBirth).format('YYYY-MM-DD')
            : undefined,
          issuanceDate: payload?.issuanceDate
            ? dayjs(payload?.issuanceDate).format('YYYY-MM-DD')
            : undefined,
          expiryDate: payload?.expiryDate
            ? dayjs(payload?.expiryDate).format('YYYY-MM-DD')
            : undefined,
        },
      }
    );
    mutate('/documents/cases');
    return documentCase.data;
  };

  const updateDocumentCase = async (
    caseId: string,
    payload: Partial<FoundDocumentCaseFormData>
  ) => {
    const documentCase = await apiFetch<DocumentCase>(`/documents/cases/${caseId}`, {
      method: 'PATCH',
      params,
      data: payload,
    });
    mutate('/documents/cases');
    return documentCase.data;
  };

  const verifyfoundDocumentCase = async (
    foundCaseId: string,
    data: StatusTransitionReasonFormData
  ) => {
    const documentCase = await apiFetch<DocumentCase>(
      `/documents/cases/found/${foundCaseId}/verify`,
      {
        method: 'POST',
        params,
        data,
      }
    );
    mutate('/documents/cases');
    return documentCase.data;
  };

  const rejectFoundDocumentCase = async (
    foundCaseId: string,
    data: StatusTransitionReasonFormData
  ) => {
    const documentCase = await apiFetch<DocumentCase>(
      `/documents/cases/found/${foundCaseId}/reject`,
      {
        method: 'POST',
        params,
        data,
      }
    );
    mutate('/documents/cases');
    return documentCase.data;
  };

  const resolveExtractionFailure = async (
    caseId: string,
    data: { resolutionType: string; resolutionMessage: string }
  ) => {
    await apiFetch(`/documents/cases/${caseId}/extractions/resolve`, {
      method: 'PATCH',
      params,
      data,
    });
    mutate('/documents/cases');
  };

  const retryExtraction = async (caseId: string) => {
    await apiFetch(`/documents/cases/${caseId}/extractions/retry`, {
      method: 'POST',
      params,
    });
    mutate('/documents/cases');
  };

  const rematch = async (caseId: string, caseType: CaseType) => {
    const lost = caseType === CaseType.LOST ? 'lost/' : '';
    await apiFetch(`/documents/cases/${lost}${caseId}/rematch`, { method: 'POST', params });
  };

  return {
    createFoundDocumentCase,
    updateFoundDocumentCase,
    deleteDocumentCase,
    restoreDocumentCase,
    uploadDocumentImage,
    updateCaseDocument,
    updateDocumentCase,
    verifyfoundDocumentCase,
    rejectFoundDocumentCase,
    resolveExtractionFailure,
    retryExtraction,
    rematch,
    anonymizeCase,
  };
};
