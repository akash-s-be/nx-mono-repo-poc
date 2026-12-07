import {
  Button,
  DashboardPage,
  type DashboardActivityItem,
  type DashboardBreakdownItem,
  type DashboardMetric,
  type DashboardQuickAction,
} from '@org/shared-ui';
import { useInRouterContext, useNavigate } from 'react-router-dom';
import { useCatalogQuery } from '../catalog/catalog.queries';

function formatCategory(category: string): string {
  return category.split('-').join(' ');
}

interface OrganisationDashboardViewProps {
  onNavigatePath?: (path: string) => void;
}

function OrganisationDashboardView({
  onNavigatePath,
}: OrganisationDashboardViewProps) {
  const query = useCatalogQuery();
  const products = query.data?.products ?? [];
  const averagePrice = products.length
    ? products.reduce((sum, product) => sum + product.price, 0) /
      products.length
    : 0;
  const averageRating = products.length
    ? products.reduce((sum, product) => sum + product.rating, 0) /
      products.length
    : 0;
  const lowStock = products.filter((product) => product.stock < 20).length;
  const categoryCounts = products.reduce<Record<string, number>>(
    (counts, product) => {
      counts[product.category] = (counts[product.category] ?? 0) + 1;
      return counts;
    },
    {},
  );

  const metrics: DashboardMetric[] = [
    {
      id: 'products',
      label: 'Catalog Products',
      value: query.isPending ? '—' : products.length,
      caption: 'available products',
      icon: 'package',
    },
    {
      id: 'price',
      label: 'Average Price',
      value: query.isPending ? '—' : `$${averagePrice.toFixed(2)}`,
      caption: 'across the catalog',
      icon: 'analytics',
    },
    {
      id: 'rating',
      label: 'Average Rating',
      value: query.isPending ? '—' : averageRating.toFixed(1),
      caption: 'customer rating',
      icon: 'star',
      trend: averageRating >= 4 ? 'positive' : 'neutral',
      change: averageRating >= 4 ? 'Top rated' : undefined,
    },
    {
      id: 'stock',
      label: 'Low Stock',
      value: query.isPending ? '—' : lowStock,
      caption: 'below 20 units',
      icon: 'bell',
      trend: lowStock > 0 ? 'negative' : 'positive',
      change: lowStock > 0 ? 'Restock soon' : 'Healthy',
    },
  ];

  const breakdown: DashboardBreakdownItem[] = Object.entries(categoryCounts)
    .sort(([, countA], [, countB]) => countB - countA)
    .slice(0, 5)
    .map(([category, count]) => ({
      id: category,
      label: formatCategory(category),
      valueLabel: `${count} products`,
      percentage: products.length
        ? Math.round((count / products.length) * 100)
        : 0,
    }));

  const activities: DashboardActivityItem[] = products
    .slice(0, 6)
    .map((product) => ({
      id: String(product.id),
      title: product.title,
      actor: formatCategory(product.category),
      status: product.stock < 20 ? 'attention' : 'completed',
      statusLabel: product.stock < 20 ? 'Low stock' : 'In stock',
      timestamp: `${product.stock} units`,
    }));

  const quickActions: DashboardQuickAction[] = [
    {
      id: 'browse-catalog',
      label: 'Explore product catalog',
      description: 'Search, filter categories, and inspect item stock',
      onClick: () => onNavigatePath?.('/catalog'),
    },
    {
      id: 'our-people',
      label: 'View our people directory',
      description: 'Find colleagues and department contacts',
      onClick: () => onNavigatePath?.('/people'),
    },
    {
      id: 'company-posts',
      label: 'Read company posts',
      description: 'Browse recent announcements and updates',
      onClick: () => onNavigatePath?.('/posts'),
    },
  ];

  return (
    <DashboardPage
      eyebrow="Organisation Insights"
      title="Organisation overview"
      subtitle="Live catalog metrics, category distribution, ratings, and inventory health."
      metrics={metrics}
      breakdown={breakdown}
      breakdownTitle="Top Catalog Categories"
      breakdownSubtitle="Share of active products across leading categories"
      activities={activities}
      activityTitle="Inventory Snapshot"
      activitySubtitle="Current stock levels for featured catalog items"
      activityColumns={['Product', 'Category', 'Stock Status', 'Inventory']}
      quickActions={quickActions}
      quickActionsTitle="Workspace Shortcuts"
      quickActionsSubtitle="Navigate directly to core organisation views"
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

function RouterOrganisationDashboard() {
  const navigate = useNavigate();
  return (
    <OrganisationDashboardView onNavigatePath={(path) => navigate(path)} />
  );
}

export function OrganisationDashboard() {
  const inRouter = useInRouterContext();
  return inRouter ? (
    <RouterOrganisationDashboard />
  ) : (
    <OrganisationDashboardView />
  );
}

export default OrganisationDashboard;
