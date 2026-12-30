import { apiFetch, APIFetchResponse, constructUrl, mutate, PaginatedData, useApi } from '@/lib/api';
import { OrganizationCategory, OrganizationFormData, PublicOrganization } from '../types';

export const useOrganizations = (params: Record<string, any> = {}, enabled = true) => {
  const { data, error, isLoading } = useApi<APIFetchResponse<PaginatedData<PublicOrganization>>>(
    enabled ? constructUrl('/organizations', params) : null
  );
  return {
    organizations: data?.data?.results ?? [],
    totalCount: data?.data?.totalCount ?? 0,
    error,
    isLoading,
  };
};

/** One organization by its ID, closed or not. */
export const useOrganization = (id: string | null) => {
  const { data, error, isLoading } = useApi<APIFetchResponse<PublicOrganization>>(
    id ? `/organizations/${id}` : null
  );
  return { organization: data?.data ?? null, error, isLoading };
};

export const useOrganizationCategories = () => {
  const { data, isLoading } = useApi<APIFetchResponse<PaginatedData<OrganizationCategory>>>(
    constructUrl('/organization-categories', { limit: 100 })
  );
  return { categories: data?.data?.results ?? [], isLoading };
};

/** A slug is required and must be unique, but nobody uses it here, so it is made from the name. */
const makeSlug = (name: string) => {
  const words = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  return `${words}-${crypto.getRandomValues(new Uint32Array(1))[0].toString(36)}`;
};

const refresh = () => {
  mutate('/organizations');
  mutate('/extended/auth/memberships');
};

export const useOrganizationsApi = () => {
  const createOrganization = async (data: OrganizationFormData) => {
    await apiFetch('/auth/organization/create', {
      method: 'POST',
      // Stay in the organization being worked in
      data: { ...data, slug: makeSlug(data.name), keepCurrentActiveOrganization: true },
    });
    refresh();
  };

  const updateOrganization = async (
    organizationId: string,
    data: Partial<OrganizationFormData>
  ) => {
    await apiFetch('/auth/organization/update', {
      method: 'POST',
      data: { organizationId, data },
    });
    refresh();
  };

  /** Closing takes a place off the public list; its records stay. */
  const setClosed = async (organizationId: string, closed: boolean) => {
    await apiFetch(`/organizations/${organizationId}/${closed ? 'close' : 'reopen'}`, {
      method: 'POST',
    });
    refresh();
  };

  return { createOrganization, updateOrganization, setClosed };
};
