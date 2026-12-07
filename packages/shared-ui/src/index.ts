export * from './lib/shared-ui';
export {
  BaseLayout,
  type BaseLayoutProps,
  type BaseLayoutBrand,
} from './lib/base-layout/base-layout';
export {
  Sidebar,
  DEFAULT_SIDEBAR_ITEMS,
  type SidebarProps,
  type SidebarNavItem,
  type SidebarBrand,
} from './lib/sidebar/sidebar';
export {
  DashboardPage,
  DEFAULT_DASHBOARD_METRICS,
  DEFAULT_DASHBOARD_BREAKDOWN,
  DEFAULT_DASHBOARD_ACTIVITIES,
  DEFAULT_DASHBOARD_QUICK_ACTIONS,
  type DashboardPageProps,
  type DashboardMetric,
  type DashboardBreakdownItem,
  type DashboardActivityItem,
  type DashboardQuickAction,
} from './lib/dashboard-page/dashboard-page';
export {
  Button,
  StatusBanner,
  type ButtonProps,
  type StatusBannerProps,
} from './lib/primitives/primitives';
export { SharedIcon, type SharedIconName } from './lib/icons/icons';
