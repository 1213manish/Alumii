import { Routes, Route, Navigate } from 'react-router-dom';
import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import useAuthStore from './store/authStore';
import AuthLayout from './layouts/AuthLayout';
import DashboardLayout from './layouts/DashboardLayout';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import HomePage from './pages/HomePage';
import DashboardPage from './pages/dashboard/DashboardPage';
import DirectoryPage from './pages/directory/DirectoryPage';
import ProfilePage from './pages/profile/ProfilePage';
import JobsPage from './pages/jobs/JobsPage';
import JobDetailPage from './pages/jobs/JobDetailPage';
import StoriesPage from './pages/stories/StoriesPage';
import StoryDetailPage from './pages/stories/StoryDetailPage';
import AdminWorkspacePage from './pages/admin/AdminWorkspacePage';
import ConnectionsPage from './pages/connections/ConnectionsPage';

const portalPath = (user) => user?.role === 'student' ? '/jobs' : user?.role === 'admin' ? '/admin' : '/dashboard';
const ProtectedRoute = ({ children }) => useAuthStore((s) => s.isAuthenticated) ? children : <Navigate to="/login" replace />;
const PublicRoute = ({ children }) => {
  const { isAuthenticated, user } = useAuthStore();
  return isAuthenticated ? <Navigate to={portalPath(user)} replace /> : children;
};
const HomeEntry = () => {
  const { isAuthenticated, user } = useAuthStore();
  return isAuthenticated ? <Navigate to={portalPath(user)} replace /> : <HomePage />;
};
const AdminRoute = ({ children }) => {
  const { isAuthenticated, user, isAdmin } = useAuthStore();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return isAdmin() ? children : <Navigate to={portalPath(user)} replace />;
};
export default function App() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const location = useLocation();
  const isPortalPage = /^\/(dashboard|jobs|directory|profile|stories|connections|admin)(\/|$)/.test(location.pathname);
  useEffect(() => {
    if (isPortalPage) {
      document.documentElement.classList.remove('dark');
    } else {
      const storedTheme = localStorage.getItem('theme') || 'dark';
      document.documentElement.classList.toggle('dark', storedTheme === 'dark');
    }
  }, [isPortalPage]);
  useEffect(() => { if (isAuthenticated) useAuthStore.getState().fetchMe(); }, [isAuthenticated]);
  return <Routes>
    <Route path="/" element={<HomeEntry />} />
    <Route element={<AuthLayout />}>
      <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
      <Route path="/register" element={<PublicRoute><RegisterPage /></PublicRoute>} />
    </Route>
    <Route element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
      <Route path="/dashboard" element={<DashboardPage />} />
      <Route path="/directory" element={<DirectoryPage />} />
      <Route path="/connections" element={<ConnectionsPage />} />
      <Route path="/profile" element={<ProfilePage />} />
      <Route path="/profile/:id" element={<ProfilePage />} />
      <Route path="/jobs" element={<JobsPage />} />
      <Route path="/jobs/:id" element={<JobDetailPage />} />
      <Route path="/stories" element={<StoriesPage />} />
      <Route path="/stories/:id" element={<StoryDetailPage />} />
    </Route>
    <Route element={<AdminRoute><DashboardLayout isAdmin /></AdminRoute>}>
      <Route path="/admin" element={<AdminWorkspacePage />} />
      <Route path="/admin/jobs" element={<JobsPage />} />
    </Route>
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>;
}
