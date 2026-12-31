import {
  apiFetch,
  APIFetchResponse,
  constructUrl,
  mutate,
  PaginatedData,
  uploadFile,
  useApi,
} from '@/lib/api';
import { ApplicationFormData, OrganizationApplication, ReviewedApplication } from '../types';

const BASE = '/organization-applications';

/** Where the proof of registration opens; only the applicant and reviewers can. */
export const proofUrl = (id: string) => `/api${BASE}/${id}/proof`;

export const useApplications = (params: Record<string, any> = {}) => {
  const { data, error, isLoading } = useApi<APIFetchResponse<PaginatedData<ReviewedApplication>>>(
    constructUrl(BASE, params)
  );
  return {
    applications: data?.data?.results ?? [],
    totalCount: data?.data?.totalCount ?? 0,
    error,
    isLoading,
  };
};

export const useApplication = (id?: string) => {
  const { data, error, isLoading } = useApi<APIFetchResponse<ReviewedApplication>>(
    id ? `${BASE}/${id}` : null
  );
  return { application: data?.data ?? null, error, isLoading };
};

/** The last application the signed-in person sent; only one can be waiting at a time. */
export const useMyLatestApplication = (enabled: boolean) => {
  const { data, error, isLoading } = useApi<
    APIFetchResponse<PaginatedData<OrganizationApplication>>
  >(enabled ? constructUrl(`${BASE}/mine`, { limit: 1 }) : null);
  return { application: data?.data?.results[0] ?? null, error, isLoading };
};

export const useApplicationsApi = () => {
  const send = async (path: string, data?: Record<string, unknown>) => {
    await apiFetch(`${BASE}${path}`, { method: 'POST', data });
    mutate(BASE);
  };

  return {
    apply: async ({ proof, ...details }: ApplicationFormData) =>
      send('', { ...details, proofKey: await uploadFile(proof) }),
    /** Creates the organization, with the applicant as its owner. */
    approve: async (id: string) => {
      await send(`/${id}/approve`);
      mutate('/organizations');
    },
    reject: (id: string, reason: string) => send(`/${id}/reject`, { reason }),
  };
};
