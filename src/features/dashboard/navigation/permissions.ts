import { EffectivePermissions } from '@/features/admin/types';

/** Granted when the user holds ANY listed action on ANY listed resource. */
export type PermissionRule = Record<string, string[]>;

const ANY_WRITE = ['create', 'update', 'delete', 'restore'];

/**
 * Which permission unlocks each page, keyed by its path segment (the same `href` the side nav
 * uses). Pages without an entry are open to everyone in that dashboard. The side nav and the route
 * guards both read these, so a page is never linked but blocked, or hidden but reachable.
 *
 * UI only — the API's own permission guards remain the enforcement.
 */

/** Pages under `/dashboard`, unlocked by the platform role. */
export const PLATFORM_PAGES: Record<string, PermissionRule> = {
  'status-transitions': { statusTransition: ['view'] },
  'chat-reports': { chatReport: ['read'] },
  'semantic-search': { match: ['query-case-matches'] },

  organizations: { organization: ['close'] },
  'organization-applications': { organizationApplication: ['review'] },
  'organization-categories': { organizationCategory: ANY_WRITE },
  'document-operation-types': { documentOperationType: ['manage'] },
  'document-types': { documentType: ANY_WRITE },
  'status-transition-reasons': { transitionReason: ANY_WRITE },
  templates: { templates: ANY_WRITE },
  iam: { iam: ['manage'] },
  // User detail is reached from the IAM users tab.
  users: { iam: ['manage'] },
  'system-settings': { setting: ['view-any', 'manage-system'] },
  'address-management': {
    addressHierarchy: ANY_WRITE,
    addressLocale: ANY_WRITE,
  },
};

/** Pages under `/organization/:slug`, unlocked by the role in that organization. */
export const ORGANIZATION_PAGES: Record<string, PermissionRule> = {
  cases: { documentCase: ['view'] },
  claims: { claim: ['view'] },
  'lost-reports': { lostCase: ['view'] },
  matches: { match: ['view'] },
  handovers: { custody: ['view'] },
  custody: { custody: ['view'] },
  people: {
    organization: ['update'],
    member: ['update', 'delete'],
    invitation: ['create', 'cancel'],
    team: ANY_WRITE,
    branch: ['create'],
    ac: ANY_WRITE,
  },
};

/** The people who run the platform. Staff of an organization have access through belonging to it. */
export const PLATFORM_STAFF: PermissionRule = { staffAccess: ['portal'] };

export const hasAnyPermission = (effective: EffectivePermissions, rule?: PermissionRule) =>
  !rule ||
  Object.entries(rule).some(([resource, actions]) =>
    actions.some((action) => effective[resource]?.includes(action))
  );
