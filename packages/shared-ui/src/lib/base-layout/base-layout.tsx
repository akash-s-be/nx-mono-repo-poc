import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { useInRouterContext, useLocation, useOutlet } from 'react-router-dom';
import {
  DashboardPage,
  type DashboardPageProps,
} from '../dashboard-page/dashboard-page';
import { SharedIcon } from '../icons/icons';
import {
  DEFAULT_SIDEBAR_ITEMS,
  Sidebar,
  type SidebarBrand,
  type SidebarNavItem,
} from '../sidebar/sidebar';
import {
  ensureSharedUiTokens,
  injectSharedUiStyles,
} from '../styles/inject-styles';
import baseLayoutCss from './base-layout.css?inline';

export type BaseLayoutBrand = SidebarBrand;

export interface BaseLayoutProps {
  children?: ReactNode;
  brand?: SidebarBrand;
  navItems?: SidebarNavItem[];
  activeItemId?: string;
  defaultActiveItemId?: string;
  onNavigate?: (item: SidebarNavItem) => void;
  headerTitle?: ReactNode;
  headerBadge?: string;
  headerActions?: ReactNode;
  sidebarFooter?: ReactNode;
  footer?: ReactNode;
  defaultCollapsed?: boolean;
  enableThemeToggle?: boolean;
  dashboardProps?: DashboardPageProps;
  className?: string;
}

const MOBILE_MEDIA_QUERY = '(max-width: 47.99rem)';
const THEME_STORAGE_KEY = 'org-shared-ui-theme';

function getInitialTheme(): 'light' | 'dark' {
  if (typeof window === 'undefined') {
    return 'light';
  }
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (stored === 'dark' || stored === 'light') {
      return stored;
    }
  } catch {
    // Ignore storage access errors
  }
  return 'light';
}

function useIsMobileViewport(): boolean {
  const [isMobile, setIsMobile] = useState(() => {
    if (
      typeof window === 'undefined' ||
      typeof window.matchMedia !== 'function'
    ) {
      return false;
    }
    return window.matchMedia(MOBILE_MEDIA_QUERY).matches;
  });

  useEffect(() => {
    if (
      typeof window === 'undefined' ||
      typeof window.matchMedia !== 'function'
    ) {
      return;
    }

    const mediaQuery = window.matchMedia(MOBILE_MEDIA_QUERY);
    const handleChange = (event: MediaQueryListEvent) => {
      setIsMobile(event.matches);
    };

    setIsMobile(mediaQuery.matches);
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  return isMobile;
}

function findMatchingNavItem(
  items: SidebarNavItem[],
  pathname?: string,
  activeItemId?: string,
): SidebarNavItem | undefined {
  if (activeItemId) {
    return items.find((item) => item.id === activeItemId);
  }
  if (!pathname) {
    return undefined;
  }
  return items.find((item) => {
    const candidates = item.matchPaths ?? [item.path];
    return candidates.some((candidate) => {
      if (candidate === '/') {
        return pathname === '/';
      }
      return pathname === candidate || pathname.startsWith(`${candidate}/`);
    });
  });
}

function DefaultRouteFallback({ item }: { item?: SidebarNavItem }) {
  return (
    <section className="org-layout-empty-route">
      <h1>{item?.label ?? 'Page'}</h1>
      <p>
        No route content is mounted for <code>{item?.path ?? 'this view'}</code>{' '}
        yet. Pass children or configure a nested route inside your app.
      </p>
    </section>
  );
}

interface BaseLayoutShellProps extends BaseLayoutProps {
  currentPath?: string;
  resolvedActiveId?: string;
  outletContent?: ReactNode;
  useRouterLinks: boolean;
  onItemSelect: (item: SidebarNavItem) => void;
}

function BaseLayoutShell({
  children,
  brand = { name: 'Workspace', subtitle: 'Control Center' },
  navItems = DEFAULT_SIDEBAR_ITEMS,
  currentPath,
  resolvedActiveId,
  outletContent,
  useRouterLinks,
  onItemSelect,
  headerTitle,
  headerBadge,
  headerActions,
  sidebarFooter,
  footer,
  defaultCollapsed = false,
  enableThemeToggle = true,
  dashboardProps,
  className,
}: BaseLayoutShellProps) {
  ensureSharedUiTokens();
  injectSharedUiStyles('base-layout', baseLayoutCss);

  const sidebarId = useId();
  const mainContentId = useId();
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const workspaceRef = useRef<HTMLDivElement>(null);
  const [isCollapsed, setIsCollapsed] = useState(defaultCollapsed);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>(getInitialTheme);
  const isMobileViewport = useIsMobileViewport();

  useEffect(() => {
    if (typeof document === 'undefined') {
      return;
    }
    document.documentElement.setAttribute('data-org-theme', theme);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage access errors
    }
  }, [theme]);

  const closeMobileDrawer = useCallback(() => {
    setIsMobileOpen(false);
    requestAnimationFrame(() => {
      menuButtonRef.current?.focus();
    });
  }, []);

  useEffect(() => {
    if (!isMobileViewport && isMobileOpen) {
      setIsMobileOpen(false);
    }
  }, [isMobileViewport, isMobileOpen]);

  useEffect(() => {
    const workspaceEl = workspaceRef.current as
      (HTMLDivElement & { inert: boolean }) | null;
    if (!workspaceEl) {
      return;
    }
    workspaceEl.inert = isMobileViewport && isMobileOpen;
  }, [isMobileViewport, isMobileOpen]);

  const activeItem = useMemo(
    () => findMatchingNavItem(navItems, currentPath, resolvedActiveId),
    [navItems, currentPath, resolvedActiveId],
  );

  const isDashboardActive =
    activeItem?.id === 'dashboard' ||
    currentPath === '/' ||
    currentPath === '/dashboard' ||
    (!activeItem && !currentPath);

  const mainContent =
    children ??
    outletContent ??
    (isDashboardActive ? (
      <DashboardPage {...dashboardProps} />
    ) : (
      <DefaultRouteFallback item={activeItem} />
    ));

  const resolvedHeaderTitle = headerTitle ?? activeItem?.label ?? 'Dashboard';

  return (
    <div
      className={
        className ? `org-layout-shell ${className}` : 'org-layout-shell'
      }
    >
      <a href={`#${mainContentId}`} className="org-skip-link">
        Skip to main content
      </a>

      <Sidebar
        id={sidebarId}
        brand={brand}
        items={navItems}
        activeItemId={resolvedActiveId}
        currentPath={currentPath}
        useRouterLinks={useRouterLinks}
        isCollapsed={isCollapsed}
        onToggleCollapse={() => setIsCollapsed((prev) => !prev)}
        isMobileOpen={isMobileOpen}
        isMobileViewport={isMobileViewport}
        onCloseMobile={closeMobileDrawer}
        onSelectItem={onItemSelect}
        footer={sidebarFooter}
      />

      <div ref={workspaceRef} className="org-layout-workspace">
        <header className="org-layout-header">
          <div className="org-layout-header-start">
            <button
              ref={menuButtonRef}
              type="button"
              className="org-layout-menu-btn"
              aria-label="Open navigation menu"
              aria-expanded={isMobileOpen}
              aria-controls={sidebarId}
              onClick={() => setIsMobileOpen(true)}
            >
              <SharedIcon name="menu" size={20} />
            </button>
            <div className="org-layout-breadcrumb">
              <span className="org-layout-breadcrumb-brand">{brand.name}</span>
              <span className="org-layout-breadcrumb-sep" aria-hidden="true">
                /
              </span>
              <span className="org-layout-header-title">
                {resolvedHeaderTitle}
              </span>
            </div>
          </div>

          <div className="org-layout-header-actions">
            {headerBadge ? (
              <span className="org-layout-env-pill">
                <span className="org-layout-env-dot" aria-hidden="true" />
                <span>{headerBadge}</span>
              </span>
            ) : null}
            {headerActions}
            {enableThemeToggle ? (
              <button
                type="button"
                className="org-layout-theme-btn"
                aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
                aria-pressed={theme === 'dark'}
                onClick={() =>
                  setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))
                }
              >
                <SharedIcon
                  name={theme === 'dark' ? 'sun' : 'moon'}
                  size={15}
                />
                <span>{theme === 'dark' ? 'Light' : 'Dark'}</span>
              </button>
            ) : null}
          </div>
        </header>

        <main id={mainContentId} tabIndex={-1} className="org-layout-main">
          <div className="org-layout-main-inner">{mainContent}</div>
        </main>

        {footer ? (
          <footer className="org-layout-footer">{footer}</footer>
        ) : null}
      </div>
    </div>
  );
}

function RouterAwareBaseLayout(props: BaseLayoutProps) {
  const location = useLocation();
  const outlet = useOutlet();

  const handleSelect = (item: SidebarNavItem) => {
    props.onNavigate?.(item);
  };

  return (
    <BaseLayoutShell
      {...props}
      currentPath={location.pathname}
      resolvedActiveId={props.activeItemId}
      outletContent={outlet}
      useRouterLinks={true}
      onItemSelect={handleSelect}
    />
  );
}

function StandaloneBaseLayout(props: BaseLayoutProps) {
  const [localActiveId, setLocalActiveId] = useState(
    props.defaultActiveItemId ?? 'dashboard',
  );

  const handleSelect = (item: SidebarNavItem) => {
    setLocalActiveId(item.id);
    props.onNavigate?.(item);
  };

  return (
    <BaseLayoutShell
      {...props}
      resolvedActiveId={props.activeItemId ?? localActiveId}
      useRouterLinks={false}
      onItemSelect={handleSelect}
    />
  );
}

export function BaseLayout(props: BaseLayoutProps) {
  const inRouter = useInRouterContext();
  return inRouter ? (
    <RouterAwareBaseLayout {...props} />
  ) : (
    <StandaloneBaseLayout {...props} />
  );
}

export default BaseLayout;
