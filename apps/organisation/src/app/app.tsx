import { PostsScreen, UsersScreen } from '@org/shared-features';
import { BaseLayout } from '@org/shared-ui';
import { Navigate, Route, Routes } from 'react-router-dom';
import { ORGANISATION_NAV_ITEMS } from './app.constants';
import { CatalogScreen } from './features/catalog/catalog-screen';
import { OrganisationDashboard } from './features/dashboard/organisation-dashboard';

export function App() {
  return (
    <Routes>
      <Route
        element={
          <BaseLayout
            brand={{
              name: 'Organisation',
              subtitle: 'Team workspace',
              href: '/',
            }}
            navItems={ORGANISATION_NAV_ITEMS}
            headerBadge="Team Workspace"
            sidebarFooter={<span>Connected · Catalog API</span>}
          />
        }
      >
        <Route index element={<OrganisationDashboard />} />
        <Route path="catalog" element={<CatalogScreen />} />
        <Route
          path="people"
          element={
            <UsersScreen
              title="Our people"
              description="Find colleagues and organisation contact details."
            />
          }
        />
        <Route path="posts" element={<PostsScreen />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}

export default App;
