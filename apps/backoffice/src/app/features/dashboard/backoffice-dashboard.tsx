import {
  Button,
  DashboardPage,
  type DashboardActivityItem,
  type DashboardBreakdownItem,
  type DashboardMetric,
  type DashboardQuickAction,
} from '@org/shared-ui';
import { useInRouterContext, useNavigate } from 'react-router-dom';
import { useOperationsQuery } from '../operations/operations.queries';

interface BackofficeDashboardViewProps {
  onNavigatePath?: (path: string) => void;
}

function BackofficeDashboardView({
  onNavigatePath,
}: BackofficeDashboardViewProps) {
  const query = useOperationsQuery();
  const todos = query.data ?? [];
  const completed = todos.filter((todo) => todo.completed).length;
  const open = todos.length - completed;
  const completionRate = todos.length
    ? Math.round((completed / todos.length) * 100)
    : 0;

  const metrics: DashboardMetric[] = [
    {
      id: 'total',
      label: 'Total Tasks',
      value: query.isPending ? '—' : todos.length,
      caption: 'operations queue',
      icon: 'activity',
    },
    {
      id: 'open',
      label: 'Open Tasks',
      value: query.isPending ? '—' : open,
      caption: 'requires attention',
      icon: 'bell',
      trend: open > completed ? 'negative' : 'neutral',
      change: todos.length ? `${100 - completionRate}%` : undefined,
    },
    {
      id: 'completed',
      label: 'Completed',
      value: query.isPending ? '—' : completed,
      caption: 'finished tasks',
      icon: 'check',
      trend: 'positive',
      change: todos.length ? `${completionRate}%` : undefined,
    },
    {
      id: 'rate',
      label: 'Completion Rate',
      value: query.isPending ? '—' : `${completionRate}%`,
      caption: 'live API result',
      icon: 'analytics',
      trend: completionRate >= 50 ? 'positive' : 'negative',
      change: completionRate >= 50 ? 'On track' : 'Needs focus',
    },
  ];

  const breakdown: DashboardBreakdownItem[] = [
    {
      id: 'completed',
      label: 'Completed work',
      valueLabel: `${completed} tasks (${completionRate}%)`,
      percentage: completionRate,
    },
    {
      id: 'open',
      label: 'Outstanding work',
      valueLabel: `${open} tasks (${100 - completionRate}%)`,
      percentage: 100 - completionRate,
    },
  ];

  const activities: DashboardActivityItem[] = todos.slice(0, 6).map((todo) => ({
    id: String(todo.id),
    title: todo.title,
    actor: `Owner #${todo.userId}`,
    status: todo.completed ? 'completed' : 'pending',
    statusLabel: todo.completed ? 'Completed' : 'Open',
    timestamp: `Task #${todo.id}`,
  }));

  const quickActions: DashboardQuickAction[] = [
    {
      id: 'open-queue',
      label: 'Open operations queue',
      description: 'Filter, search, and triage active tasks',
      onClick: () => onNavigatePath?.('/operations'),
    },
    {
      id: 'user-directory',
      label: 'Manage user directory',
      description: 'Inspect owners and contact information',
      onClick: () => onNavigatePath?.('/users'),
    },
    {
      id: 'content-review',
      label: 'Review published content',
      description: 'Audit latest posts from the editorial feed',
      onClick: () => onNavigatePath?.('/posts'),
    },
  ];

  return (
    <DashboardPage
      eyebrow="Backoffice Operations"
      title="Backoffice overview"
      subtitle="Live operational metrics, queue completion progress, and team activity."
      metrics={metrics}
      breakdown={breakdown}
      breakdownTitle="Queue Completion"
      breakdownSubtitle="Real-time split between finished and open tasks"
      activities={activities}
      activityTitle="Latest Queue Items"
      activitySubtitle="Most recent administrative items synced from the queue"
      activityColumns={['Task', 'Assignee', 'Status', 'Reference']}
      quickActions={quickActions}
      quickActionsTitle="Backoffice Shortcuts"
      quickActionsSubtitle="Jump straight into key operational workflows"
      isLoading={query.isPending}
      errorMessage={
        query.isError ? 'Dashboard data could not be loaded.' : undefined
      }
      onRetry={() => void query.refetch()}
      actions={
        <Button
          variant="primary"
          icon="refresh"
          loading={query.isFetching}
          onClick={() => void query.refetch()}
        >
          {query.isFetching ? 'Refreshing…' : 'Refresh data'}
        </Button>
      }
    />
  );
}

function RouterBackofficeDashboard() {
  const navigate = useNavigate();
  return <BackofficeDashboardView onNavigatePath={(path) => navigate(path)} />;
}

export function BackofficeDashboard() {
  const inRouter = useInRouterContext();
  return inRouter ? <RouterBackofficeDashboard /> : <BackofficeDashboardView />;
}

export default BackofficeDashboard;
