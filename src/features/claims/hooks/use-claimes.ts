import useSWR from 'swr';
import { useOrganizationQuery } from '@/features/organization-context/hooks/useOrganizationQuery';
import { apiFetch, APIFetchResponse, constructUrl, mutate, PaginatedData } from '@/lib/api';
import { Claim, RejectClaimFormData, VerifyClaimFormData } from '../types';

export const useClaims = (paras: Record<string, any> = {}) => {
  const { params: organization, ready } = useOrganizationQuery();
  const url = constructUrl('/claim', {
    ...organization,
    v: 'custom:include(match,foundDocumentCase,user)',
    ...paras,
  });
  const { data, error, isLoading } = useSWR<APIFetchResponse<PaginatedData<Claim>>>(
    ready ? url : null
  );
  return {
    claims: data?.data?.results ?? [],
    totalCount: data?.data?.totalCount ?? 0,
    currentPage: data?.data?.currentPage ?? 1,
    pageSize: data?.data?.pageSize ?? 20,
    error,
    isLoading,
  };
};

export const useClaim = (claimId?: string, paras: Record<string, any> = {}) => {
  const { params: organization, ready } = useOrganizationQuery();
  const url = constructUrl(`/claim/${claimId}`, {
    ...organization,
    v: 'custom:include(verification,attachments,match:include(lostDocumentCase:include(case:include(document:include(type,additionalFields)))),foundDocumentCase:include(case:include(document:include(type,images,additionalFields))),user)',
    ...paras,
  });
  const { data, error, isLoading } = useSWR<APIFetchResponse<Claim>>(claimId && ready ? url : null);
  return {
    claim: data?.data,
    error,
    isLoading,
  };
};

export const useClaimApi = () => {
  const { params: organization } = useOrganizationQuery();

  const verifyClaim = async (claimId: string, data: VerifyClaimFormData) => {
    const url = constructUrl(`/claim/${claimId}/verify`, organization);
    const res = await apiFetch<Claim>(url, {
      method: 'POST',
      data,
    });
    mutate('/claim');
    return res.data;
  };
  const rejectClaim = async (claimId: string, data: RejectClaimFormData) => {
    const url = constructUrl(`/claim/${claimId}/reject`, organization);
    const res = await apiFetch<Claim>(url, {
      method: 'POST',
      data,
    });
    mutate('/claim');
    return res.data;
  };

  const reviewClaim = async (claimId: string, data: VerifyClaimFormData) => {
    const url = constructUrl(`/claim/${claimId}/review`, organization);
    const res = await apiFetch<Claim>(url, {
      method: 'POST',
      data,
    });
    mutate('/claim');
    return res.data;
  };

  const verifyReviewedClaim = async (claimId: string, data: VerifyClaimFormData) => {
    const url = constructUrl(`/claim/${claimId}/verify-reviewed`, organization);
    const res = await apiFetch<Claim>(url, {
      method: 'POST',
      data,
    });
    mutate('/claim');
    return res.data;
  };

  const rejectReviewedClaim = async (claimId: string, data: RejectClaimFormData) => {
    const url = constructUrl(`/claim/${claimId}/reject-reviewed`, organization);
    const res = await apiFetch<Claim>(url, {
      method: 'POST',
      data,
    });
    mutate('/claim');
    return res.data;
  };

  return { verifyClaim, rejectClaim, reviewClaim, verifyReviewedClaim, rejectReviewedClaim };
};
