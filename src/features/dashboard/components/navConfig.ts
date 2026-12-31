import { TablerIconName } from '@/components/TablerIcon';

export type NavItem = {
  icon: TablerIconName;
  label: string;
  /** Path segment inside the dashboard; `''` is its overview. */
  href: string;
};

export type NavGroup = {
  type: 'group';
  label: string;
  items: NavItem[];
};

export type NavEntry = ({ type: 'item' } & NavItem) | NavGroup;

/** Under `/dashboard`: running the platform itself. Documents are worked on inside an organization. */
export const PLATFORM_NAV: NavEntry[] = [
  { type: 'item', icon: 'gauge', label: 'Dashboard', href: '' },
  {
    type: 'group',
    label: 'Oversight',
    items: [
      { icon: 'history', label: 'Status Transitions', href: 'status-transitions' },
      { icon: 'messageReport', label: 'Chat Reports', href: 'chat-reports' },
      { icon: 'vectorTriangle', label: 'Semantic Search', href: 'semantic-search' },
    ],
  },
  {
    type: 'group',
    label: 'Configuration',
    items: [
      { icon: 'building', label: 'Organizations', href: 'organizations' },
      {
        icon: 'fileCertificate',
        label: 'Organization Applications',
        href: 'organization-applications',
      },
      { icon: 'category', label: 'Organization Categories', href: 'organization-categories' },
      { icon: 'settingsAutomation', label: 'Operation Types', href: 'document-operation-types' },
      { icon: 'idBadge2', label: 'Document Types', href: 'document-types' },
      { icon: 'messageQuestion', label: 'Transition Reasons', href: 'status-transition-reasons' },
      { icon: 'template', label: 'Templates', href: 'templates' },
      { icon: 'shieldLock', label: 'Access Control', href: 'iam' },
      { icon: 'adjustments', label: 'System Settings', href: 'system-settings' },
      { icon: 'mapPin', label: 'Address Management', href: 'address-management' },
    ],
  },
  { type: 'item', icon: 'settings', label: 'Settings', href: 'settings' },
];

/** Under `/organization/:slug`: the work of one organization. */
export const ORGANIZATION_NAV: NavEntry[] = [
  { type: 'item', icon: 'gauge', label: 'Dashboard', href: '' },
  {
    type: 'group',
    label: 'Counter',
    items: [
      { icon: 'arrowsExchange', label: 'Handovers', href: 'handovers' },
      { icon: 'buildingWarehouse', label: 'Custody', href: 'custody' },
      { icon: 'fileSearch', label: 'Lost Reports', href: 'lost-reports' },
    ],
  },
  {
    type: 'group',
    label: 'Case Management',
    items: [
      { icon: 'files', label: 'Cases', href: 'cases' },
      { icon: 'filterQuestion', label: 'Claims', href: 'claims' },
      { icon: 'exchange', label: 'Matches', href: 'matches' },
    ],
  },
  {
    type: 'group',
    label: 'Organization',
    items: [{ icon: 'usersGroup', label: 'People & Details', href: 'people' }],
  },
  { type: 'item', icon: 'settings', label: 'My Settings', href: 'settings' },
];
