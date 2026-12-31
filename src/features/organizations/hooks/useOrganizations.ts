import { apiFetch, APIFetchResponse, constructUrl, mutate, PaginatedData, useApi } from '@/lib/api';
import {
  OrganizationCategory,
  OrganizationCategoryFormData,
  OrganizationFormData,
  PublicOrganization,
} from '../types';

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

/** Every category an organization can choose, or a page of them. */
export const useOrganizationCategories = (params: Record<string, any> = { limit: 100 }) => {
  const { data, error, isLoading } = useApi<APIFetchResponse<PaginatedData<OrganizationCategory>>>(
    constructUrl('/organization-categories', params)
  );
  return {
    categories: data?.data?.results ?? [],
    totalCount: data?.data?.totalCount ?? 0,
    error,
    isLoading,
  };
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
  /** Whoever adds a branch becomes its owner. A main one starts from an application instead. */
  const createBranch = async (parentId: string, data: Omit<OrganizationFormData, 'categoryId'>) => {
    await apiFetch('/auth/organization/create', {
      method: 'POST',
      // Stay in the organization being worked in
      data: { ...data, parentId, slug: makeSlug(data.name), keepCurrentActiveOrganization: true },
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

  return { createBranch, updateOrganization, setClosed };
};

export const useOrganizationCategoriesApi = () => {
  const send = async (
    path: string,
    method: string,
    data?: Partial<OrganizationCategoryFormData>
  ) => {
    await apiFetch(`/organization-categories${path}`, { method, data });
    mutate('/organization-categories');
    // Organizations show the name of theirs
    mutate('/organizations');
  };

  return {
    createCategory: (data: OrganizationCategoryFormData) => send('', 'POST', data),
    /** The code is fixed at creation. */
    updateCategory: (id: string, data: Omit<OrganizationCategoryFormData, 'code'>) =>
      send(`/${id}`, 'PATCH', data),
    /** Organizations in it keep it, but no new one can choose it. `purge` deletes an unused one. */
    removeCategory: (id: string, purge = false) =>
      send(`/${id}${purge ? '?purge=true' : ''}`, 'DELETE'),
    restoreCategory: (id: string) => send(`/${id}/restore`, 'PUT'),
  };
};
