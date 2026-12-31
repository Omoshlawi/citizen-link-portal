import { apiFetch, APIFetchResponse, constructUrl, mutate, PaginatedData, useApi } from '@/lib/api';
import { AddressHierarchyNode } from '../types';

type AddressFilters = Record<string, string | number | boolean | undefined>;

export const useAddressHierarchy = (filters: AddressFilters = {}, skip = false) => {
  const url = skip ? null : constructUrl('/address-hierarchy', filters);
  const {
    data,
    error,
    isLoading,
    mutate: swrMutate,
  } = useApi<APIFetchResponse<PaginatedData<AddressHierarchyNode>>>(url);
  return {
    hierarchy: data?.data?.results ?? [],
    totalCount: data?.data?.totalCount ?? 0,
    currentPage: data?.data?.currentPage ?? 1,
    pageSize: data?.data?.pageSize ?? 12,
    error,
    isLoading,
    mutate: swrMutate,
  };
};

export const useAddressHierarchyApi = () => {
  const deleteHierarchyNode = async (id: string) => {
    const response = await apiFetch<AddressHierarchyNode>(`/address-hierarchy/${id}`, {
      method: 'DELETE',
    });
    return response.data;
  };

  const restoreHierarchyNode = async (id: string) => {
    const response = await apiFetch<AddressHierarchyNode>(`/address-hierarchy/${id}/restore`, {
      method: 'POST',
    });
    return response.data;
  };

  const mutateAddressHierarchy = () => mutate('/address-hierarchy');

  return {
    deleteHierarchyNode,
    restoreHierarchyNode,
    mutateAddressHierarchy,
  };
};
