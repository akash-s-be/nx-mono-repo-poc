import type { SidebarNavItem } from '@org/shared-ui';

export const ORGANISATION_NAV_ITEMS: SidebarNavItem[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    path: '/',
    icon: 'dashboard',
    section: 'Overview',
  },
  {
    id: 'catalog',
    label: 'Product catalog',
    path: '/catalog',
    icon: 'package',
    section: 'Organisation',
  },
  {
    id: 'users',
    label: 'Our people',
    path: '/people',
    icon: 'users',
    section: 'Organisation',
  },
  {
    id: 'posts',
    label: 'Company posts',
    path: '/posts',
    icon: 'document',
    section: 'Organisation',
  },
];
