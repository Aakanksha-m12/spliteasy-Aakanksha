import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { BootScreen } from './components/BootScreen.jsx';
import { useAuth } from './lib/auth.jsx';
import { AuthPage } from './pages/AuthPage.jsx';
import { GroupPage } from './pages/GroupPage.jsx';
import { GroupsPage } from './pages/GroupsPage.jsx';
import { NotFound } from './pages/NotFound.jsx';
import { Privacy } from './pages/Privacy.jsx';

/**
 * Wraps every logged-in page. While the stored token is being checked we show
 * the boot screen; without a user we redirect to /login and remember where
 * the user was heading (so login can send them back there).
 */
function Protected({ children }) {
  const { user, booting } = useAuth();
  const location = useLocation();

  if (booting) return <BootScreen />;
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  return children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/groups" replace />} />
      <Route path="/login" element={<AuthPage mode="login" />} />
      <Route path="/register" element={<AuthPage mode="register" />} />
      <Route path="/privacy" element={<Privacy />} />
      <Route
        path="/groups"
        element={
          <Protected>
            <GroupsPage />
          </Protected>
        }
      />
      <Route
        path="/groups/:groupId"
        element={
          <Protected>
            <GroupPage />
          </Protected>
        }
      />
      <Route
        path="*"
        element={
          <Protected>
            <NotFound />
          </Protected>
        }
      />
    </Routes>
  );
}
