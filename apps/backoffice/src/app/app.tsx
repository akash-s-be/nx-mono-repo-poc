import { PostsScreen, UsersScreen } from '@org/shared-features';
import { BaseLayout } from '@org/shared-ui';
import { Navigate, Route, Routes } from 'react-router-dom';
import { BACKOFFICE_NAV_ITEMS } from './app.constants';
import { OperationsScreen } from './features/operations/operations-screen';
import { BackofficeDashboard } from './features/dashboard/backoffice-dashboard';

export function App() {
  return (
    <Routes>
      <Route
        element={
          <BaseLayout
            brand={{ name: 'Backoffice', subtitle: 'Admin console', href: '/' }}
            navItems={BACKOFFICE_NAV_ITEMS}
            headerBadge="Admin Console"
            sidebarFooter={<span>Connected · Operations API</span>}
          />
        }
      >
        <Route index element={<BackofficeDashboard />} />
        <Route path="operations" element={<OperationsScreen />} />
        <Route
          path="users"
          element={
            <UsersScreen
              title="User directory"
              description="Search all users available to the backoffice team."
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
