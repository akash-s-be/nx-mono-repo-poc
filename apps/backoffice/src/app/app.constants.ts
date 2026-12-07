import type { SidebarNavItem } from '@org/shared-ui';

export const BACKOFFICE_NAV_ITEMS: SidebarNavItem[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    path: '/',
    icon: 'dashboard',
    section: 'Overview',
  },
  {
    id: 'operations',
    label: 'Operations queue',
    path: '/operations',
    icon: 'activity',
    section: 'Backoffice',
  },
  {
    id: 'users',
    label: 'User directory',
    path: '/users',
    icon: 'users',
    section: 'Management',
  },
  {
    id: 'posts',
    label: 'Content review',
    path: '/posts',
    icon: 'document',
    section: 'Management',
  },
];
