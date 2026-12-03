import {
  useEffect,
  useMemo,
  useRef,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { Link } from 'react-router-dom';
import { SharedIcon, type SharedIconName } from '../icons/icons';
import {
  ensureSharedUiTokens,
  injectSharedUiStyles,
} from '../styles/inject-styles';
import sidebarCss from './sidebar.css?inline';

export interface SidebarNavItem {
  id: string;
  label: string;
  path: string;
  /** Additional route pathnames that should mark this item active. */
  matchPaths?: string[];
  icon?: SharedIconName | ReactNode;
  badge?: string | number;
  section?: string;
}

export interface SidebarBrand {
  name: string;
  subtitle?: string;
  logo?: ReactNode;
  href?: string;
}

export const DEFAULT_SIDEBAR_ITEMS: SidebarNavItem[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    path: '/dashboard',
    matchPaths: ['/', '/dashboard'],
    icon: 'dashboard',
    section: 'Overview',
  },
  {
    id: 'analytics',
    label: 'Analytics',
    path: '/analytics',
    icon: 'analytics',
    section: 'Overview',
  },
  {
    id: 'users',
    label: 'Team & Users',
    path: '/users',
    icon: 'users',
    section: 'Workspace',
  },
  {
    id: 'projects',
    label: 'Projects',
    path: '/projects',
    icon: 'folder',
    section: 'Workspace',
  },
  {
    id: 'settings',
    label: 'Settings',
    path: '/settings',
    icon: 'settings',
    section: 'System',
  },
];

export interface SidebarProps {
  id?: string;
  brand?: SidebarBrand;
  items?: SidebarNavItem[];
  activeItemId?: string;
  currentPath?: string;
  useRouterLinks?: boolean;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
  isMobileOpen?: boolean;
  isMobileViewport?: boolean;
  onCloseMobile?: () => void;
  onSelectItem?: (item: SidebarNavItem) => void;
  footer?: ReactNode;
}

function isNavItemActive(
  item: SidebarNavItem,
  activeItemId?: string,
  currentPath?: string,
): boolean {
  if (activeItemId) {
    return item.id === activeItemId;
  }
  if (!currentPath) {
    return false;
  }
  const candidates = item.matchPaths ?? [item.path];
  return candidates.some((candidate) => {
    if (candidate === '/') {
      return currentPath === '/';
    }
    return (
      currentPath === candidate || currentPath.startsWith(`${candidate}/`)
    );
  });
}

function renderNavIcon(icon?: SharedIconName | ReactNode): ReactNode {
  if (!icon) {
    return null;
  }
  if (typeof icon === 'string') {
    return <SharedIcon name={icon as SharedIconName} size={18} />;
  }
  return icon;
}

function getBrandInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) {
    return 'W';
  }
  if (words.length === 1) {
    return words[0].slice(0, 2).toUpperCase();
  }
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

export function Sidebar({
  id = 'org-primary-sidebar',
  brand = { name: 'Workspace', subtitle: 'Control Center' },
  items = DEFAULT_SIDEBAR_ITEMS,
  activeItemId,
  currentPath,
  useRouterLinks = false,
  isCollapsed = false,
  onToggleCollapse,
  isMobileOpen = false,
  isMobileViewport = false,
  onCloseMobile,
  onSelectItem,
  footer,
}: SidebarProps) {
  ensureSharedUiTokens();
  injectSharedUiStyles('sidebar', sidebarCss);

  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (isMobileViewport && isMobileOpen) {
      closeButtonRef.current?.focus();
    }
  }, [isMobileViewport, isMobileOpen]);

  useEffect(() => {
    if (!isMobileViewport || !isMobileOpen || !onCloseMobile) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onCloseMobile();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isMobileViewport, isMobileOpen, onCloseMobile]);

  const sections = useMemo(() => {
    const grouped = new Map<string, SidebarNavItem[]>();
    for (const item of items) {
      const key = item.section ?? 'Navigation';
      const existing = grouped.get(key);
      if (existing) {
        existing.push(item);
      } else {
        grouped.set(key, [item]);
      }
    }
    return Array.from(grouped.entries());
  }, [items]);

  const handleLinkClick = (
    event: MouseEvent<HTMLAnchorElement>,
    item: SidebarNavItem,
  ) => {
    if (!useRouterLinks) {
      event.preventDefault();
    }
    onSelectItem?.(item);
    if (isMobileOpen) {
      onCloseMobile?.();
    }
  };

  const brandContent = (
    <>
      <span className="org-sidebar-brand-mark" aria-hidden="true">
        {brand.logo ?? getBrandInitials(brand.name)}
      </span>
      <span className="org-sidebar-brand-text">
        <span className="org-sidebar-brand-name">{brand.name}</span>
        {brand.subtitle ? (
          <span className="org-sidebar-brand-subtitle">{brand.subtitle}</span>
        ) : null}
      </span>
    </>
  );

  const isDrawerDialog = isMobileViewport && isMobileOpen;

  return (
    <>
      <div
        className="org-sidebar-backdrop"
        data-open={isMobileOpen ? 'true' : 'false'}
        aria-hidden="true"
        onClick={() => onCloseMobile?.()}
      />

      <aside
        id={id}
        className="org-sidebar"
        data-collapsed={isCollapsed ? 'true' : 'false'}
        data-mobile-open={isMobileOpen ? 'true' : 'false'}
        role={isDrawerDialog ? 'dialog' : undefined}
        aria-modal={isDrawerDialog ? true : undefined}
        aria-label={isDrawerDialog ? 'Navigation drawer' : 'Sidebar'}
        aria-hidden={isMobileViewport && !isMobileOpen ? true : undefined}
      >
        <div className="org-sidebar-header">
          {brand.href && useRouterLinks ? (
            <Link to={brand.href} className="org-sidebar-brand">
              {brandContent}
            </Link>
          ) : (
            <div className="org-sidebar-brand">{brandContent}</div>
          )}

          {onToggleCollapse ? (
            <button
              type="button"
              className="org-sidebar-icon-btn org-sidebar-collapse-btn"
              onClick={onToggleCollapse}
              aria-expanded={!isCollapsed}
              aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              <SharedIcon
                name={isCollapsed ? 'chevron-right' : 'chevron-left'}
                size={16}
              />
            </button>
          ) : null}

          {onCloseMobile ? (
            <button
              ref={closeButtonRef}
              type="button"
              className="org-sidebar-icon-btn org-sidebar-close-btn"
              onClick={onCloseMobile}
              aria-label="Close navigation menu"
            >
              <SharedIcon name="close" size={16} />
            </button>
          ) : null}
        </div>

        <nav className="org-sidebar-nav" aria-label="Primary">
          {sections.map(([sectionName, sectionItems]) => (
            <div key={sectionName}>
              <p className="org-sidebar-section-label">{sectionName}</p>
              <ul className="org-sidebar-list">
                {sectionItems.map((item) => {
                  const active = isNavItemActive(
                    item,
                    activeItemId,
                    currentPath,
                  );

                  const linkBody = (
                    <>
                      {renderNavIcon(item.icon)}
                      <span className="org-sidebar-link-label">
                        {item.label}
                      </span>
                      {item.badge !== undefined ? (
                        <span className="org-sidebar-link-badge">
                          {item.badge}
                        </span>
                      ) : null}
                    </>
                  );

                  return (
                    <li key={item.id}>
                      {useRouterLinks ? (
                        <Link
                          to={item.path}
                          className="org-sidebar-link"
                          aria-current={active ? 'page' : undefined}
                          aria-label={isCollapsed ? item.label : undefined}
                          onClick={(event) => handleLinkClick(event, item)}
                        >
                          {linkBody}
                        </Link>
                      ) : (
                        <a
                          href={item.path}
                          className="org-sidebar-link"
                          aria-current={active ? 'page' : undefined}
                          aria-label={isCollapsed ? item.label : undefined}
                          onClick={(event) => handleLinkClick(event, item)}
                        >
                          {linkBody}
                        </a>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        {footer ? <div className="org-sidebar-footer">{footer}</div> : null}
      </aside>
    </>
  );
}

export default Sidebar;
