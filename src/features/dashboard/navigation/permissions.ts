import { EffectivePermissions } from '@/features/admin/types';

/** Granted when the user holds ANY listed action on ANY listed resource. */
export type PermissionRule = Record<string, string[]>;

/** Where a page's permission comes from: the platform role, or the role in the active organization. */
export type PageRule = { platform: PermissionRule } | { organization: PermissionRule };

const ANY_WRITE = ['create', 'update', 'delete', 'restore'];

/**
 * Which permission unlocks each dashboard page, keyed by its path segment under
 * `/dashboard` (the same `href` the side nav uses). Pages without an entry are
 * open to every signed-in staff member. The side nav and the route guards both
 * read this map, so a page is never linked but blocked, or hidden but reachable.
 *
 * UI only — the API's own permission guards remain the enforcement.
 */
export const PAGE_PERMISSIONS: Record<string, PageRule> = {
  // Case management
  cases: { platform: { documentCase: ['list-any'] } },
  claims: { platform: { claim: ['list-any'] } },
  matches: { platform: { match: ['list-any'] } },
  'status-transitions': { platform: { statusTransition: ['view'] } },
  'chat-reports': { platform: { chatReport: ['read'] } },

  // Work inside the active organization
  handovers: { organization: { custody: ['view'] } },
  custody: { organization: { custody: ['view'] } },
  organization: {
    organization: {
      organization: ['update'],
      member: ['update', 'delete'],
      invitation: ['create', 'cancel'],
      team: ANY_WRITE,
      ac: ANY_WRITE,
    },
  },

  // Configuration
  organizations: { platform: { organization: ['create', 'close'] } },
  'document-operation-types': { platform: { documentOperationType: ['manage'] } },
  'document-types': { platform: { documentType: ANY_WRITE } },
  'status-transition-reasons': { platform: { transitionReason: ANY_WRITE } },
  templates: { platform: { templates: ANY_WRITE } },
  iam: { platform: { iam: ['manage'] } },
  // User detail is reached from the IAM users tab.
  users: { platform: { iam: ['manage'] } },
  'system-settings': { platform: { setting: ['view-any', 'manage-system'] } },
  'address-management': {
    platform: {
      addressHierarchy: ANY_WRITE,
      addressLocale: ANY_WRITE,
      address: ['view-any'],
    },
  },
};

/** The people who run the platform. Staff of an organization have access through belonging to it. */
export const PLATFORM_STAFF: PermissionRule = { staffAccess: ['portal'] };

export const hasAnyPermission = (effective: EffectivePermissions, rule?: PermissionRule) =>
  !rule ||
  Object.entries(rule).some(([resource, actions]) =>
    actions.some((action) => effective[resource]?.includes(action))
  );
