import { fireEvent, render, screen } from '@testing-library/react';
import { DashboardPage } from './dashboard-page';

describe('DashboardPage', () => {
  it('renders default KPI cards, progress metrics, quick actions, and activity table', () => {
    render(<DashboardPage />);

    expect(
      screen.getByRole('heading', { level: 1, name: 'Dashboard' }),
    ).toBeTruthy();
    expect(screen.getByText('Active Members')).toBeTruthy();
    expect(screen.getByText('2,840')).toBeTruthy();
    expect(
      screen.getByRole('progressbar', { name: 'Organisation Onboarding' }),
    ).toBeTruthy();
    expect(
      screen.getByRole('table', { name: 'Recent workspace activity log' }),
    ).toBeTruthy();
    expect(screen.getByText('Updated workspace access roles')).toBeTruthy();
  });

  it('renders custom props and invokes quick action callbacks', () => {
    const onInvite = vi.fn();

    render(
      <DashboardPage
        title="Backoffice Dashboard"
        subtitle="Real-time tenant metrics"
        quickActions={[
          {
            id: 'invite',
            label: 'Invite Admin',
            description: 'Grant administrative permissions',
            onClick: onInvite,
          },
        ]}
      />,
    );

    expect(
      screen.getByRole('heading', { level: 1, name: 'Backoffice Dashboard' }),
    ).toBeTruthy();
    expect(screen.getByText('Real-time tenant metrics')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: /Invite Admin/i }));
    expect(onInvite).toHaveBeenCalledTimes(1);
  });
});
