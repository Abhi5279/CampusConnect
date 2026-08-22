import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/common/Navbar';
import Sidebar from './components/common/Sidebar';
import LoadingSpinner from './components/common/LoadingSpinner';
import PWAInstallPrompt from './components/common/PWAInstallPrompt';

// Auth Pages
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';

// Student Pages
import StudentDashboard from './pages/student/StudentDashboard';
import CreateRequestPage from './pages/student/CreateRequestPage';
import AvailableRequestsPage from './pages/student/AvailableRequestsPage';
import MyRequestsPage from './pages/student/MyRequestsPage';
import AcceptedRequestsPage from './pages/student/AcceptedRequestsPage';
import RequestDetailsPage from './pages/student/RequestDetailsPage';
import NotificationsPage from './pages/student/NotificationsPage';
import ProfilePage from './pages/student/ProfilePage';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import PendingRegistrationsPage from './pages/admin/PendingRegistrationsPage';
import StudentManagementPage from './pages/admin/StudentManagementPage';
import AdminRequestsPage from './pages/admin/AdminRequestsPage';
import DisputesPage from './pages/admin/DisputesPage';
import AuditLogsPage from './pages/admin/AuditLogsPage';

// Layout wrapper for authenticated pages
const ProtectedLayout = ({ children, adminOnly = false }) => {
  const { user, token, loading, isAdmin } = useAuth();

  if (loading) return <LoadingSpinner text="Authenticating..." />;
  if (!token || !user) return <Navigate to="/login" replace />;

  if (adminOnly && !isAdmin) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9FB]">
      <Navbar />
      <div className="flex flex-1">
        <Sidebar />
        <main className="flex-1 p-6 overflow-y-auto max-w-7xl">
          {children}
        </main>
      </div>
    </div>
  );
};

// Root index redirect logic
const RootRedirect = () => {
  const { user, token, loading, isAdmin } = useAuth();

  if (loading) return <LoadingSpinner text="Checking session..." />;
  if (!token || !user) return <Navigate to="/login" replace />;
  if (isAdmin) return <Navigate to="/admin/dashboard" replace />;
  return <Navigate to="/dashboard" replace />;
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <PWAInstallPrompt />
        <Routes>
          {/* Public Authentication Routes */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Root Redirect */}
          <Route path="/" element={<RootRedirect />} />

          {/* Student Protected Routes */}
          <Route path="/dashboard" element={<ProtectedLayout><StudentDashboard /></ProtectedLayout>} />
          <Route path="/requests" element={<ProtectedLayout><AvailableRequestsPage /></ProtectedLayout>} />
          <Route path="/requests/create" element={<ProtectedLayout><CreateRequestPage /></ProtectedLayout>} />
          <Route path="/requests/my" element={<ProtectedLayout><MyRequestsPage /></ProtectedLayout>} />
          <Route path="/requests/accepted" element={<ProtectedLayout><AcceptedRequestsPage /></ProtectedLayout>} />
          <Route path="/requests/:id" element={<ProtectedLayout><RequestDetailsPage /></ProtectedLayout>} />
          <Route path="/notifications" element={<ProtectedLayout><NotificationsPage /></ProtectedLayout>} />
          <Route path="/profile" element={<ProtectedLayout><ProfilePage /></ProtectedLayout>} />

          {/* Admin Protected Routes */}
          <Route path="/admin/dashboard" element={<ProtectedLayout adminOnly={true}><AdminDashboard /></ProtectedLayout>} />
          <Route path="/admin/registrations" element={<ProtectedLayout adminOnly={true}><PendingRegistrationsPage /></ProtectedLayout>} />
          <Route path="/admin/students" element={<ProtectedLayout adminOnly={true}><StudentManagementPage /></ProtectedLayout>} />
          <Route path="/admin/requests" element={<ProtectedLayout adminOnly={true}><AdminRequestsPage /></ProtectedLayout>} />
          <Route path="/admin/disputes" element={<ProtectedLayout adminOnly={true}><DisputesPage /></ProtectedLayout>} />
          <Route path="/admin/audit-logs" element={<ProtectedLayout adminOnly={true}><AuditLogsPage /></ProtectedLayout>} />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
