import type { ReactNode } from 'react';
import { SharedIcon, type SharedIconName } from '../icons/icons';
import { StatusBanner } from '../primitives/primitives';
import {
  ensureSharedUiTokens,
  injectSharedUiStyles,
} from '../styles/inject-styles';
import dashboardPageCss from './dashboard-page.css?inline';

export interface DashboardMetric {
  id: string;
  label: string;
  value: string | number;
  change?: string;
  trend?: 'positive' | 'negative' | 'neutral';
  caption?: string;
  icon?: SharedIconName;
}

export interface DashboardActivityItem {
  id: string;
  title: string;
  actor: string;
  status: 'completed' | 'pending' | 'attention';
  statusLabel: string;
  timestamp: string;
}

export interface DashboardBreakdownItem {
  id: string;
  label: string;
  valueLabel: string;
  percentage: number;
}

export interface DashboardQuickAction {
  id: string;
  label: string;
  description?: string;
  onClick?: () => void;
}

export interface DashboardPageProps {
  eyebrow?: string;
  title?: string;
  subtitle?: string;
  actions?: ReactNode;
  metrics?: DashboardMetric[];
  breakdown?: DashboardBreakdownItem[];
  breakdownTitle?: string;
  breakdownSubtitle?: string;
  activities?: DashboardActivityItem[];
  activityTitle?: string;
  activitySubtitle?: string;
  activityColumns?: [string, string, string, string];
  quickActions?: DashboardQuickAction[];
  quickActionsTitle?: string;
  quickActionsSubtitle?: string;
  isLoading?: boolean;
  errorMessage?: string;
  onRetry?: () => void;
  children?: ReactNode;
  className?: string;
}

export const DEFAULT_DASHBOARD_METRICS: DashboardMetric[] = [
  {
    id: 'active-users',
    label: 'Active Members',
    value: '2,840',
    change: '+12.4%',
    trend: 'positive',
    caption: 'vs last 30 days',
    icon: 'users',
  },
  {
    id: 'active-projects',
    label: 'Active Workspaces',
    value: '148',
    change: '+6.1%',
    trend: 'positive',
    caption: 'vs last 30 days',
    icon: 'folder',
  },
  {
    id: 'completion-rate',
    label: 'Task Completion',
    value: '94.2%',
    change: '+1.8%',
    trend: 'positive',
    caption: 'rolling 7 days',
    icon: 'activity',
  },
  {
    id: 'pending-reviews',
    label: 'Pending Reviews',
    value: '19',
    change: '-4',
    trend: 'neutral',
    caption: 'awaiting approval',
    icon: 'bell',
  },
];

export const DEFAULT_DASHBOARD_BREAKDOWN: DashboardBreakdownItem[] = [
  {
    id: 'onboarding',
    label: 'Organisation Onboarding',
    valueLabel: '84%',
    percentage: 84,
  },
  {
    id: 'deployments',
    label: 'Automated Workflows',
    valueLabel: '72%',
    percentage: 72,
  },
  {
    id: 'compliance',
    label: 'Compliance Checks',
    valueLabel: '96%',
    percentage: 96,
  },
  {
    id: 'support-sla',
    label: 'SLA Response Target',
    valueLabel: '91%',
    percentage: 91,
  },
];

export const DEFAULT_DASHBOARD_ACTIVITIES: DashboardActivityItem[] = [
  {
    id: 'act-1',
    title: 'Updated workspace access roles',
    actor: 'Aarav Mehta',
    status: 'completed',
    statusLabel: 'Completed',
    timestamp: '10 mins ago',
  },
  {
    id: 'act-2',
    title: 'Organisation billing profile review',
    actor: 'Priya Nair',
    status: 'pending',
    statusLabel: 'Pending',
    timestamp: '42 mins ago',
  },
  {
    id: 'act-3',
    title: 'SSO certificate renewal reminder',
    actor: 'System Monitor',
    status: 'attention',
    statusLabel: 'Needs attention',
    timestamp: '2 hours ago',
  },
  {
    id: 'act-4',
    title: 'Published Q4 operational report',
    actor: 'Rohan Kapoor',
    status: 'completed',
    statusLabel: 'Completed',
    timestamp: 'Yesterday',
  },
];

export const DEFAULT_DASHBOARD_QUICK_ACTIONS: DashboardQuickAction[] = [
  {
    id: 'invite-member',
    label: 'Invite team member',
    description: 'Send workspace access and assign a role',
  },
  {
    id: 'create-workspace',
    label: 'Create new project',
    description: 'Set up shared defaults and permissions',
  },
  {
    id: 'export-report',
    label: 'Export summary report',
    description: 'Download current period activity metrics',
  },
];

function clampPercentage(value: number): number {
  return Math.min(100, Math.max(0, value));
}

export function DashboardPage({
  eyebrow,
  title = 'Dashboard',
  subtitle = 'Overview of key metrics, operational progress, and recent activity.',
  actions,
  metrics = DEFAULT_DASHBOARD_METRICS,
  breakdown = DEFAULT_DASHBOARD_BREAKDOWN,
  breakdownTitle = 'Operational Readiness',
  breakdownSubtitle = 'Completion across active workspace workflows',
  activities = DEFAULT_DASHBOARD_ACTIVITIES,
  activityTitle = 'Recent Activity',
  activitySubtitle = 'Latest updates across teams and services',
  activityColumns = ['Event', 'Owner', 'Status', 'Updated'],
  quickActions = DEFAULT_DASHBOARD_QUICK_ACTIONS,
  quickActionsTitle = 'Quick Actions',
  quickActionsSubtitle = 'Common tasks connected to your workspace',
  isLoading = false,
  errorMessage,
  onRetry,
  children,
  className,
}: DashboardPageProps) {
  ensureSharedUiTokens();
  injectSharedUiStyles('dashboard-page', dashboardPageCss);

  return (
    <div className={className ? `org-dashboard ${className}` : 'org-dashboard'}>
      <div className="org-dashboard-hero">
        <div>
          {eyebrow ? <p className="org-dashboard-eyebrow">{eyebrow}</p> : null}
          <h1 className="org-dashboard-title">{title}</h1>
          {subtitle ? (
            <p className="org-dashboard-subtitle">{subtitle}</p>
          ) : null}
        </div>
        {actions ? (
          <div className="org-dashboard-actions">{actions}</div>
        ) : null}
      </div>

      {errorMessage ? (
        <StatusBanner
          tone="error"
          title="Unable to load live dashboard data"
          message={errorMessage}
          onAction={onRetry}
        />
      ) : null}

      <section aria-labelledby="org-dashboard-metrics-heading">
        <h2
          id="org-dashboard-metrics-heading"
          className="org-ui-visually-hidden"
        >
          Key metrics
        </h2>
        <div className="org-dashboard-kpi-grid">
          {metrics.map((metric) => (
            <article key={metric.id} className="org-dashboard-kpi-card">
              <div className="org-dashboard-kpi-top">
                <span className="org-dashboard-kpi-label">{metric.label}</span>
                {metric.icon ? (
                  <span className="org-dashboard-kpi-icon">
                    <SharedIcon name={metric.icon} size={16} />
                  </span>
                ) : null}
              </div>
              {isLoading ? (
                <div
                  className="org-ui-skeleton org-dashboard-skeleton-value"
                  aria-hidden="true"
                />
              ) : (
                <div className="org-dashboard-kpi-value">{metric.value}</div>
              )}
              {(metric.change || metric.caption) && (
                <div className="org-dashboard-kpi-meta">
                  {metric.change ? (
                    <span
                      className="org-dashboard-trend"
                      data-tone={metric.trend ?? 'neutral'}
                    >
                      {metric.trend === 'positive' ? (
                        <SharedIcon name="trend-up" size={12} />
                      ) : metric.trend === 'negative' ? (
                        <SharedIcon name="trend-down" size={12} />
                      ) : null}
                      <span>{metric.change}</span>
                    </span>
                  ) : null}
                  {metric.caption ? <span>{metric.caption}</span> : null}
                </div>
              )}
            </article>
          ))}
        </div>
      </section>

      <div className="org-dashboard-content-grid">
        <section
          className="org-dashboard-panel"
          aria-labelledby="org-dashboard-breakdown-heading"
        >
          <div className="org-dashboard-panel-header">
            <div>
              <h2
                id="org-dashboard-breakdown-heading"
                className="org-dashboard-panel-title"
              >
                {breakdownTitle}
              </h2>
              <p className="org-dashboard-panel-caption">{breakdownSubtitle}</p>
            </div>
          </div>

          {isLoading ? (
            <div className="org-dashboard-skeleton-rows" aria-hidden="true">
              <div className="org-ui-skeleton org-dashboard-skeleton-line" />
              <div className="org-ui-skeleton org-dashboard-skeleton-line" />
              <div className="org-ui-skeleton org-dashboard-skeleton-line" />
            </div>
          ) : breakdown.length === 0 ? (
            <div className="org-dashboard-empty-state">
              No breakdown metrics available yet.
            </div>
          ) : (
            <div className="org-dashboard-bars">
              {breakdown.map((item) => {
                const widthPercent = clampPercentage(item.percentage);
                return (
                  <div key={item.id} className="org-dashboard-bar-row">
                    <div className="org-dashboard-bar-header">
                      <span className="org-dashboard-bar-label">
                        {item.label}
                      </span>
                      <span className="org-dashboard-bar-value">
                        {item.valueLabel}
                      </span>
                    </div>
                    <div
                      className="org-dashboard-bar-track"
                      role="progressbar"
                      aria-label={item.label}
                      aria-valuenow={widthPercent}
                      aria-valuemin={0}
                      aria-valuemax={100}
                    >
                      <div
                        className="org-dashboard-bar-fill"
                        style={{ inlineSize: `${widthPercent}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section
          className="org-dashboard-panel"
          aria-labelledby="org-dashboard-quick-heading"
        >
          <div className="org-dashboard-panel-header">
            <div>
              <h2
                id="org-dashboard-quick-heading"
                className="org-dashboard-panel-title"
              >
                {quickActionsTitle}
              </h2>
              <p className="org-dashboard-panel-caption">
                {quickActionsSubtitle}
              </p>
            </div>
          </div>

          <ul className="org-dashboard-quick-list">
            {quickActions.map((action) => (
              <li key={action.id}>
                <button
                  type="button"
                  className="org-dashboard-quick-btn"
                  onClick={action.onClick}
                >
                  <span className="org-dashboard-quick-meta">
                    <span className="org-dashboard-quick-title">
                      {action.label}
                    </span>
                    {action.description ? (
                      <span className="org-dashboard-quick-desc">
                        {action.description}
                      </span>
                    ) : null}
                  </span>
                  <SharedIcon name="chevron-right" size={16} />
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section
        className="org-dashboard-panel"
        aria-labelledby="org-dashboard-activity-heading"
      >
        <div className="org-dashboard-panel-header">
          <div>
            <h2
              id="org-dashboard-activity-heading"
              className="org-dashboard-panel-title"
            >
              {activityTitle}
            </h2>
            <p className="org-dashboard-panel-caption">{activitySubtitle}</p>
          </div>
        </div>

        <div className="org-dashboard-table-wrap">
          <table className="org-dashboard-table">
            <caption className="org-ui-visually-hidden">
              Recent workspace activity log
            </caption>
            <thead>
              <tr>
                <th scope="col">{activityColumns[0]}</th>
                <th scope="col">{activityColumns[1]}</th>
                <th scope="col">{activityColumns[2]}</th>
                <th scope="col">{activityColumns[3]}</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={4}>
                    <div
                      className="org-ui-skeleton org-dashboard-skeleton-line"
                      aria-hidden="true"
                    />
                  </td>
                </tr>
              ) : activities.length === 0 ? (
                <tr>
                  <td colSpan={4} className="org-dashboard-empty-state">
                    No recent items to display.
                  </td>
                </tr>
              ) : (
                activities.map((activity) => (
                  <tr key={activity.id}>
                    <td>{activity.title}</td>
                    <td>{activity.actor}</td>
                    <td>
                      <span
                        className="org-dashboard-status-pill"
                        data-status={activity.status}
                      >
                        {activity.statusLabel}
                      </span>
                    </td>
                    <td>{activity.timestamp}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {children}
    </div>
  );
}

export default DashboardPage;
