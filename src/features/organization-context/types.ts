import type { PublicOrganization } from '@/features/organizations/types';

/** One organization the signed-in person belongs to, and their roles in it. */
export interface Membership {
  id: string;
  organizationId: string;
  userId: string;
  /** Role slugs, comma-separated. */
  role: string;
  createdAt: string;
  organization: Pick<PublicOrganization, 'id' | 'name' | 'slug' | 'level1' | 'level2' | 'closedAt'>;
}
