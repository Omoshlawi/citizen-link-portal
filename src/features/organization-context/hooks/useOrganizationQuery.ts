import { useActiveOrganization } from './useActiveOrganization';

/**
 * Sent with every request for an organization's records. Without it the API answers with the
 * caller's own, and it refuses an organization other than the one the session is working in.
 */
export const useOrganizationQuery = () => {
  const { organizationId } = useActiveOrganization();
  return { params: { organizationId: organizationId ?? undefined }, ready: Boolean(organizationId) };
};
