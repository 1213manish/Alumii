import { Routes, Route, Navigate } from 'react-router-dom';
import { useEffect } from 'react';
import useAuthStore from './store/authStore';

// Layouts
import AuthLayout    from './layouts/AuthLayout';
import DashboardLayout from './layouts/DashboardLayout';

// Auth Pages
import LoginPage    from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage';
import VerifyEmailPage from './pages/auth/VerifyEmailPage';

// Main Pages
import HomePage        from './pages/HomePage';
import DashboardPage   from './pages/dashboard/DashboardPage';
import DirectoryPage   from './pages/directory/DirectoryPage';
import ProfilePage     from './pages/profile/ProfilePage';
import JobsPage        from './pages/jobs/JobsPage';
import JobDetailPage   from './pages/jobs/JobDetailPage';
import EventsPage      from './pages/events/EventsPage';
import EventDetailPage from './pages/events/EventDetailPage';
import MentorshipPage  from './pages/mentorship/MentorshipPage';
import MessagesPage    from './pages/messages/MessagesPage';
import StoriesPage     from './pages/stories/StoriesPage';
import StoryDetailPage from './pages/stories/StoryDetailPage';
import DonationsPage   from './pages/donations/DonationsPage';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminUsers     from './pages/admin/AdminUsers';
import AdminJobs      from './pages/admin/AdminJobs';
import AdminEvents    from './pages/admin/AdminEvents';

// Guards
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated } = useAuthStore();
  return isAuthenticated ? children : <Navigate to="/login" replace />;
};

const AdminRoute = ({ children }) => {
  const { isAuthenticated, isAdmin } = useAuthStore();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (!isAdmin()) return <Navigate to="/dashboard" replace />;
  return children;
};

const PublicRoute = ({ children }) => {
  const { isAuthenticated } = useAuthStore();
  return isAuthenticated ? <Navigate to="/dashboard" replace /> : children;
};

export default function App() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  useEffect(() => {
    const storedTheme = localStorage.getItem('theme') || 'dark';
    if (storedTheme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      useAuthStore.getState().fetchMe();
    }
  }, [isAuthenticated]);

  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<HomePage />} />

      {/* Auth */}
      <Route element={<AuthLayout />}>
        <Route path="/login"    element={<PublicRoute><LoginPage /></PublicRoute>} />
        <Route path="/register" element={<PublicRoute><RegisterPage /></PublicRoute>} />
        <Route path="/forgot-password" element={<PublicRoute><ForgotPasswordPage /></PublicRoute>} />
        <Route path="/verify-email" element={<PublicRoute><VerifyEmailPage /></PublicRoute>} />
      </Route>

      {/* App — Dashboard Layout */}
      <Route element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
        <Route path="/dashboard"           element={<DashboardPage />} />
        <Route path="/directory"           element={<DirectoryPage />} />
        <Route path="/profile"             element={<ProfilePage />} />
        <Route path="/profile/:id"         element={<ProfilePage />} />
        <Route path="/jobs"                element={<JobsPage />} />
        <Route path="/jobs/:id"            element={<JobDetailPage />} />
        <Route path="/events"              element={<EventsPage />} />
        <Route path="/events/:id"          element={<EventDetailPage />} />
        <Route path="/mentorship"          element={<MentorshipPage />} />
        <Route path="/messages"            element={<MessagesPage />} />
        <Route path="/messages/:id"        element={<MessagesPage />} />
        <Route path="/stories"             element={<StoriesPage />} />
        <Route path="/stories/:id"         element={<StoryDetailPage />} />
        <Route path="/donations"           element={<DonationsPage />} />
      </Route>

      {/* Admin */}
      <Route element={<AdminRoute><DashboardLayout isAdmin /></AdminRoute>}>
        <Route path="/admin"               element={<AdminDashboard />} />
        <Route path="/admin/users"         element={<AdminUsers />} />
        <Route path="/admin/jobs"          element={<AdminJobs />} />
        <Route path="/admin/events"        element={<AdminEvents />} />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
