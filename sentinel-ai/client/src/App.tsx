import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import { NotificationProvider } from '@/context/NotificationContext';
import { AppLayout } from '@/components/layout/AppLayout';
import LoginPage from '@/pages/LoginPage';
import DashboardPage from '@/pages/DashboardPage';
import EmployeesPage from '@/pages/EmployeesPage';
import EmployeeProfilePage from '@/pages/EmployeeProfilePage';
import LiveMonitoringPage from '@/pages/LiveMonitoringPage';
import ThreatDetectionPage from '@/pages/ThreatDetectionPage';
import CasesPage from '@/pages/CasesPage';
import AuditLogsPage from '@/pages/AuditLogsPage';
import HoneytokensPage from '@/pages/HoneytokensPage';
import SettingsPage from '@/pages/SettingsPage';
import LeadershipPage from '@/pages/LeadershipPage';

function LoginRedirect() {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (user) return <Navigate to={user.role === 'employee' ? '/honeytokens' : '/dashboard'} replace />;
  return <LoginPage />;
}

function RoleRedirect() {
  const { user } = useAuth();
  if (user?.role === 'employee') return <Navigate to="/honeytokens" replace />;
  return <Navigate to="/dashboard" replace />;
}

function ProtectedRoute({ children, roles }: { children: React.ReactNode; roles?: string[] }) {
  const { user } = useAuth();
  if (roles && user && !roles.includes(user.role)) {
    return <Navigate to={user.role === 'employee' ? '/honeytokens' : '/dashboard'} replace />;
  }
  return <>{children}</>;
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <NotificationProvider>
          <Routes>
            <Route path="/login" element={<LoginRedirect />} />
            <Route element={<AppLayout />}>
              <Route index element={<RoleRedirect />} />
              <Route path="dashboard" element={<ProtectedRoute roles={['admin', 'analyst']}><DashboardPage /></ProtectedRoute>} />
              <Route path="employees" element={<ProtectedRoute roles={['admin', 'analyst']}><EmployeesPage /></ProtectedRoute>} />
              <Route path="employees/:id" element={<ProtectedRoute roles={['admin', 'analyst']}><EmployeeProfilePage /></ProtectedRoute>} />
              <Route path="live" element={<ProtectedRoute roles={['admin', 'analyst']}><LiveMonitoringPage /></ProtectedRoute>} />
              <Route path="threats" element={<ProtectedRoute roles={['admin', 'analyst']}><ThreatDetectionPage /></ProtectedRoute>} />
              <Route path="cases" element={<ProtectedRoute roles={['admin', 'analyst']}><CasesPage /></ProtectedRoute>} />
              <Route path="audit" element={<ProtectedRoute roles={['admin', 'analyst']}><AuditLogsPage /></ProtectedRoute>} />
              <Route path="honeytokens" element={<HoneytokensPage />} />
              <Route path="leadership" element={<ProtectedRoute roles={['admin']}><LeadershipPage /></ProtectedRoute>} />
              <Route path="settings" element={<SettingsPage />} />
            </Route>
          </Routes>
        </NotificationProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
