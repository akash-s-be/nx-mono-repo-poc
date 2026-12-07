import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { BaseLayout } from './base-layout';
import { DashboardPage } from '../dashboard-page/dashboard-page';

describe('BaseLayout', () => {
  it('renders the sidebar and connected DashboardPage by default in standalone mode', () => {
    render(<BaseLayout brand={{ name: 'Backoffice', subtitle: 'Admin' }} />);

    expect(screen.getAllByText('Backoffice').length).toBeGreaterThan(0);
    const dashboardLink = screen.getByRole('link', { name: 'Dashboard' });
    expect(dashboardLink.getAttribute('aria-current')).toBe('page');
    expect(
      screen.getByRole('heading', { level: 1, name: 'Dashboard' }),
    ).toBeTruthy();
  });

  it('switches views and updates aria-current when sidebar items are clicked in standalone mode', () => {
    render(<BaseLayout />);

    const analyticsLink = screen.getByRole('link', { name: 'Analytics' });
    fireEvent.click(analyticsLink);

    expect(analyticsLink.getAttribute('aria-current')).toBe('page');
    expect(
      screen
        .getByRole('link', { name: 'Dashboard' })
        .getAttribute('aria-current'),
    ).toBeNull();
    expect(
      screen.getByRole('heading', { level: 1, name: 'Analytics' }),
    ).toBeTruthy();

    fireEvent.click(screen.getByRole('link', { name: 'Dashboard' }));
    expect(
      screen.getByRole('heading', { level: 1, name: 'Dashboard' }),
    ).toBeTruthy();
  });

  it('connects sidebar navigation to React Router routes via Outlet', () => {
    render(
      <MemoryRouter initialEntries={['/analytics']}>
        <Routes>
          <Route element={<BaseLayout brand={{ name: 'Organisation' }} />}>
            <Route path="/" element={<DashboardPage title="Org Dashboard" />} />
            <Route
              path="/dashboard"
              element={<DashboardPage title="Org Dashboard" />}
            />
            <Route path="/analytics" element={<h1>Analytics Overview</h1>} />
          </Route>
        </Routes>
      </MemoryRouter>,
    );

    expect(
      screen.getByRole('heading', { level: 1, name: 'Analytics Overview' }),
    ).toBeTruthy();
    expect(
      screen
        .getByRole('link', { name: 'Analytics' })
        .getAttribute('aria-current'),
    ).toBe('page');

    fireEvent.click(screen.getByRole('link', { name: 'Dashboard' }));

    expect(
      screen.getByRole('heading', { level: 1, name: 'Org Dashboard' }),
    ).toBeTruthy();
    expect(
      screen
        .getByRole('link', { name: 'Dashboard' })
        .getAttribute('aria-current'),
    ).toBe('page');
  });

  it('toggles desktop sidebar collapse state', () => {
    render(<BaseLayout />);

    const collapseBtn = screen.getByRole('button', {
      name: 'Collapse sidebar',
    });
    expect(collapseBtn.getAttribute('aria-expanded')).toBe('true');

    fireEvent.click(collapseBtn);

    const expandBtn = screen.getByRole('button', { name: 'Expand sidebar' });
    expect(expandBtn.getAttribute('aria-expanded')).toBe('false');
  });

  it('toggles between light and dark themes in the header', () => {
    render(<BaseLayout />);

    const themeBtn = screen.getByRole('button', {
      name: 'Switch to dark theme',
    });
    expect(document.documentElement.getAttribute('data-org-theme')).toBe(
      'light',
    );

    fireEvent.click(themeBtn);

    expect(document.documentElement.getAttribute('data-org-theme')).toBe(
      'dark',
    );
    expect(
      screen.getByRole('button', { name: 'Switch to light theme' }),
    ).toBeTruthy();
  });
});
