import useSWR from 'swr';
import { useOrganizationQuery } from '@/features/organization-context/hooks/useOrganizationQuery';
import { APIFetchResponse, constructUrl, PaginatedData } from '@/lib/api';
import { Match } from '../types';

export const useMatches = (params: Record<string, any> = {}) => {
  const { params: organization, ready } = useOrganizationQuery();
  const url = constructUrl('/matching', {
    ...organization,
    v: 'custom:include(lostDocumentCase:include(case:include(document:include(type))),foundDocumentCase:include(case:include(document:include(type))))',
    ...params,
  });
  const { data, error, isLoading, mutate } = useSWR<APIFetchResponse<PaginatedData<Match>>>(
    ready ? url : null
  );
  return {
    matches: data?.data?.results ?? [],
    totalCount: data?.data?.totalCount ?? 0,
    currentPage: data?.data?.currentPage ?? 1,
    pageSize: data?.data?.pageSize ?? 12,
    isLoading,
    error,
    mutate,
  };
};

export const useMatch = (matchId?: string) => {
  const { params: organization, ready } = useOrganizationQuery();
  const url =
    matchId && ready
      ? constructUrl(`/matching/${matchId}`, {
          ...organization,
          v: 'custom:include(lostDocumentCase:include(case:include(document:include(type,images,additionalFields))),foundDocumentCase:include(case:include(document:include(type,images,additionalFields))))',
        })
      : null;
  const { data, error, isLoading } = useSWR<APIFetchResponse<Match>>(url);
  return {
    match: data?.data,
    isLoading,
    error,
  };
};
