import { QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { queryClient } from '@/lib/queryClient';
import { ThemeProvider } from '@/app/theme/ThemeContext';
import { ToastProvider } from '@/app/toast/ToastContext';
import { AuthProvider } from '@/features/auth/context/AuthContext';
import { ProtectedRoute } from '@/features/auth/components/ProtectedRoute';
import { PermissionRoute } from '@/features/auth/components/PermissionRoute';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { AppLayout } from '@/components/layout/AppLayout';
import { PageHeader } from '@/components/layout/PageHeader';
import { LoginPage } from '@/features/auth/pages/LoginPage';
import { RegisterPage } from '@/features/auth/pages/RegisterPage';
import { ForgotPasswordPage } from '@/features/auth/pages/ForgotPasswordPage';
import { ResetPasswordPage } from '@/features/auth/pages/ResetPasswordPage';
import { ForbiddenPage } from '@/app/ForbiddenPage';
import { NotFoundPage } from '@/app/NotFoundPage';
import { HealthCheckPage } from '@/app/HealthCheckPage';

function RootRedirect() {
  const { isAuthenticated, isInitializing, getLandingRoute } = useAuth();
  if (isInitializing) return null;
  return <Navigate to={isAuthenticated ? getLandingRoute() : '/login'} replace />;
}

function ModuleShellPlaceholder({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <div>
      <PageHeader
        eyebrow={eyebrow}
        title={title}
        subtitle="Workspace layout and permission routing verified."
      />
      <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-600 shadow-sm dark:border-[#1E323D] dark:bg-[#111E26] dark:text-slate-400">
        Module screen will be mounted here in upcoming phase tasks.
      </div>
    </div>
  );
}

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <ToastProvider>
          <AuthProvider>
            <BrowserRouter>
              <Routes>
                {/* Public Routes */}
                <Route path="/health" element={<HealthCheckPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                <Route path="/reset-password" element={<ResetPasswordPage />} />
                <Route path="/403" element={<ForbiddenPage />} />

                {/* Protected Workspace Layout */}
                <Route element={<ProtectedRoute />}>
                  <Route element={<AppLayout />}>
                    {/* Admin Routes */}
                    <Route
                      path="/admin"
                      element={<ModuleShellPlaceholder eyebrow="Clinical Overview" title="Admin Dashboard" />}
                    />
                    <Route
                      path="/admin/users"
                      element={
                        <PermissionRoute permission="users.view">
                          <ModuleShellPlaceholder eyebrow="Administration" title="User Management" />
                        </PermissionRoute>
                      }
                    />
                    <Route
                      path="/admin/roles"
                      element={
                        <PermissionRoute permission="roles.view">
                          <ModuleShellPlaceholder eyebrow="Administration" title="Roles & Permissions" />
                        </PermissionRoute>
                      }
                    />
                    <Route
                      path="/admin/settings"
                      element={
                        <PermissionRoute permission="settings.view">
                          <ModuleShellPlaceholder eyebrow="System Configuration" title="Hospital Settings" />
                        </PermissionRoute>
                      }
                    />
                    <Route
                      path="/admin/audit-logs"
                      element={
                        <PermissionRoute permission="audit_logs.view">
                          <ModuleShellPlaceholder eyebrow="Security & Compliance" title="Audit Logs" />
                        </PermissionRoute>
                      }
                    />
                    <Route
                      path="/admin/*"
                      element={<ModuleShellPlaceholder eyebrow="Admin Panel" title="Module View" />}
                    />

                    {/* Receptionist Routes */}
                    <Route
                      path="/reception"
                      element={<ModuleShellPlaceholder eyebrow="Reception Desk" title="Reception Dashboard" />}
                    />
                    <Route
                      path="/reception/*"
                      element={<ModuleShellPlaceholder eyebrow="Reception Desk" title="Reception Module" />}
                    />

                    {/* Doctor Routes */}
                    <Route
                      path="/doctor"
                      element={<ModuleShellPlaceholder eyebrow="Clinical Workspace" title="Doctor Dashboard" />}
                    />
                    <Route
                      path="/doctor/*"
                      element={<ModuleShellPlaceholder eyebrow="Clinical Workspace" title="Doctor Module" />}
                    />

                    {/* Accountant Routes */}
                    <Route
                      path="/finance"
                      element={<ModuleShellPlaceholder eyebrow="Finance Workspace" title="Finance Dashboard" />}
                    />
                    <Route
                      path="/finance/*"
                      element={<ModuleShellPlaceholder eyebrow="Finance Workspace" title="Finance Module" />}
                    />

                    {/* Patient Portal Routes */}
                    <Route
                      path="/portal"
                      element={<ModuleShellPlaceholder eyebrow="Patient Portal" title="Patient Home" />}
                    />
                    <Route
                      path="/portal/*"
                      element={<ModuleShellPlaceholder eyebrow="Patient Portal" title="Patient Module" />}
                    />

                    {/* Shared Routes for All Logged-in Roles */}
                    <Route
                      path="/notifications"
                      element={<ModuleShellPlaceholder eyebrow="Alerts" title="Notifications" />}
                    />
                    <Route
                      path="/profile"
                      element={<ModuleShellPlaceholder eyebrow="Account" title="My Profile & Password" />}
                    />
                  </Route>
                </Route>

                <Route path="/" element={<RootRedirect />} />
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </BrowserRouter>
          </AuthProvider>
        </ToastProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;