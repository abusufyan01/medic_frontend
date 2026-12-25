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
import { AdminDashboardPage } from '@/features/dashboard/pages/AdminDashboardPage';
import { ReceptionDashboardPage } from '@/features/dashboard/pages/ReceptionDashboardPage';
import { DoctorDashboardPage } from '@/features/dashboard/pages/DoctorDashboardPage';
import { FinanceDashboardPage } from '@/features/dashboard/pages/FinanceDashboardPage';
import { PatientDashboardPage } from '@/features/dashboard/pages/PatientDashboardPage';
import { UsersListPage } from '@/features/users/pages/UsersListPage';
import { RolesPermissionsPage } from '@/features/users/pages/RolesPermissionsPage';
import { SettingsPage } from '@/features/settings/pages/SettingsPage';
import { AuditLogsPage } from '@/features/audit/pages/AuditLogsPage';
import { PatientsListPage } from '@/features/patients/pages/PatientsListPage';
import { PatientCreatePage } from '@/features/patients/pages/PatientCreatePage';
import { PatientEditPage } from '@/features/patients/pages/PatientEditPage';
import { PatientProfilePage } from '@/features/patients/pages/PatientProfilePage';
import { PatientPortalProfilePage } from '@/features/patients/pages/PatientPortalProfilePage';
import { DoctorsDirectoryPage } from '@/features/doctors/pages/DoctorsDirectoryPage';
import { AdminDoctorsListPage } from '@/features/doctors/pages/AdminDoctorsListPage';
import { AdminDoctorCreatePage } from '@/features/doctors/pages/AdminDoctorCreatePage';
import { AdminDoctorEditPage } from '@/features/doctors/pages/AdminDoctorEditPage';
import { DepartmentsPage } from '@/features/doctors/pages/DepartmentsPage';
import { SpecializationsPage } from '@/features/doctors/pages/SpecializationsPage';
import { DoctorSchedulePage } from '@/features/doctors/pages/DoctorSchedulePage';
import { PriceListPage } from '@/features/billing/pages/PriceListPage';
import { InvoicesListPage } from '@/features/billing/pages/InvoicesListPage';
import { InvoiceFormPage } from '@/features/billing/pages/InvoiceFormPage';
import { InvoiceDetailPage } from '@/features/billing/pages/InvoiceDetailPage';
import { RefundsApprovalPage } from '@/features/billing/pages/RefundsApprovalPage';
import { PatientPortalInvoicesPage } from '@/features/billing/pages/PatientPortalInvoicesPage';
import { OnlinePaymentReturnPage } from '@/features/billing/pages/OnlinePaymentReturnPage';
import { ExpensesListPage } from '@/features/billing/pages/ExpensesListPage';
import { AccountantDashboardPage } from '@/features/billing/pages/AccountantDashboardPage';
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
                <Route path="/health" element={<HealthCheckPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                <Route path="/reset-password" element={<ResetPasswordPage />} />
                <Route path="/403" element={<ForbiddenPage />} />

                <Route element={<ProtectedRoute />}>
                  <Route element={<AppLayout />}>
                    {/* Admin Routes */}
                    <Route path="/admin" element={<AdminDashboardPage />} />
                    <Route path="/admin" element={<AdminDashboardPage />} />
                    <Route path="/admin/doctors" element={<AdminDoctorsListPage />} />
                    <Route path="/admin/doctors/new" element={<AdminDoctorCreatePage />} />
                    <Route path="/admin/doctors/:id/edit" element={<AdminDoctorEditPage />} />
                    <Route path="/admin/doctors/departments" element={<DepartmentsPage />} />
                    <Route path="/admin/doctors/specializations" element={<SpecializationsPage />} />
                    <Route path="/admin/billing" element={<InvoicesListPage />} />
<Route path="/admin/billing/invoices" element={<InvoicesListPage />} />
<Route path="/admin/billing/invoices/new" element={<InvoiceFormPage />} />
<Route path="/admin/billing/invoices/:id" element={<InvoiceDetailPage />} />
<Route path="/admin/billing/invoices/:id/edit" element={<InvoiceFormPage />} />
<Route path="/admin/billing/price-list" element={<PriceListPage />} />
<Route path="/admin/billing/refunds" element={<RefundsApprovalPage />} />
<Route path="/admin/billing/expenses" element={<ExpensesListPage />} />
                    
                    <Route
                      path="/admin/patients"
                      element={
                        <PermissionRoute permission="patients.view">
                          <PatientsListPage />
                        </PermissionRoute>
                      }
                    />
                    <Route
                      path="/admin/patients/new"
                      element={
                        <PermissionRoute permission="patients.create">
                          <PatientCreatePage />
                        </PermissionRoute>
                      }
                    />
                    <Route
                      path="/admin/patients/:id"
                      element={
                        <PermissionRoute permission="patients.view">
                          <PatientProfilePage />
                        </PermissionRoute>
                      }
                    />
                    <Route
                      path="/admin/patients/:id/edit"
                      element={
                        <PermissionRoute permission="patients.update">
                          <PatientEditPage />
                        </PermissionRoute>
                      }
                    />

                    <Route path="/admin/doctors/:id/schedule" element={<DoctorSchedulePage />} />
                    <Route
                      path="/admin/users"
                      element={
                        <PermissionRoute permission="users.view">
                          <UsersListPage />
                        </PermissionRoute>
                      }
                    />
                    <Route
                      path="/admin/roles"
                      element={
                        <PermissionRoute permission="roles.view">
                          <RolesPermissionsPage />
                        </PermissionRoute>
                      }
                    />
                    <Route
                      path="/admin/settings"
                      element={
                        <PermissionRoute permission="settings.view">
                          <SettingsPage />
                        </PermissionRoute>
                      }
                    />
                    <Route
                      path="/admin/audit-logs"
                      element={
                        <PermissionRoute permission="audit_logs.view">
                          <AuditLogsPage />
                        </PermissionRoute>
                      }
                    />

                    <Route path="/admin/billing/price-list" element={<PriceListPage />} />
                    <Route path="/admin/billing" element={<InvoicesListPage />} />
<Route path="/admin/billing/invoices" element={<InvoicesListPage />} />
<Route path="/admin/billing/invoices/new" element={<InvoiceFormPage />} />
<Route path="/admin/billing/invoices/:id" element={<InvoiceDetailPage />} />
<Route path="/admin/billing/invoices/:id/edit" element={<InvoiceFormPage />} />
<Route path="/admin/billing/price-list" element={<PriceListPage />} />
                    <Route
                      path="/admin/*"
                      element={<ModuleShellPlaceholder eyebrow="Admin Panel" title="Module View" />}
                    />
                    <Route path="/admin/doctors" element={<DoctorsDirectoryPage />} />

                    {/* Receptionist Routes */}
                    <Route path="/reception" element={<ReceptionDashboardPage />} />
                    <Route path="/reception/doctors" element={<DoctorsDirectoryPage />} />
                    <Route
                      path="/reception/patients"
                      element={
                        <PermissionRoute permission="patients.view">
                          <PatientsListPage />
                        </PermissionRoute>
                      }
                    />
                    <Route
                      path="/reception/patients/new"
                      element={
                        <PermissionRoute permission="patients.create">
                          <PatientCreatePage />
                        </PermissionRoute>
                      }
                    />
                    <Route
                      path="/reception/patients/:id"
                      element={
                        <PermissionRoute permission="patients.view">
                          <PatientProfilePage />
                        </PermissionRoute>
                      }
                    />
                    <Route
                      path="/reception/patients/:id/edit"
                      element={
                        <PermissionRoute permission="patients.update">
                          <PatientEditPage />
                        </PermissionRoute>
                      }
                    />
                    <Route
                      path="/reception/*"
                      element={<ModuleShellPlaceholder eyebrow="Reception Desk" title="Reception Module" />}
                    />
                    <Route path="/reception/invoices" element={<InvoicesListPage />} />
<Route path="/reception/invoices/new" element={<InvoiceFormPage />} />
<Route path="/reception/invoices/:id" element={<InvoiceDetailPage />} />
<Route path="/reception/invoices/:id/edit" element={<InvoiceFormPage />} />

                    {/* Doctor Routes */}
                    <Route path="/doctor" element={<DoctorDashboardPage />} />
                    <Route
                      path="/doctor/*"
                      element={<ModuleShellPlaceholder eyebrow="Clinical Workspace" title="Doctor Module" />}
                    />

                    <Route path="/doctor/availability" element={<DoctorSchedulePage />} />

                    {/* Accountant Routes */}
                    <Route path="/finance" element={<FinanceDashboardPage />} />
                    <Route path="/finance/price-list" element={<PriceListPage />} />
                    <Route
                      path="/finance/*"
                      element={<ModuleShellPlaceholder eyebrow="Finance Workspace" title="Finance Module" />}
                    />
                    <Route path="/finance/invoices" element={<InvoicesListPage />} />
<Route path="/finance/invoices/new" element={<InvoiceFormPage />} />
<Route path="/finance/invoices/:id" element={<InvoiceDetailPage />} />
<Route path="/finance/invoices/:id/edit" element={<InvoiceFormPage />} />
<Route path="/finance/price-list" element={<PriceListPage />} />
<Route path="/finance/refunds" element={<RefundsApprovalPage />} />
<Route path="/finance" element={<AccountantDashboardPage />} />
<Route path="/finance/expenses" element={<ExpensesListPage />} />

                    {/* Patient Portal Routes */}
<Route path="/portal" element={<PatientDashboardPage />} />
<Route path="/portal/doctors" element={<DoctorsDirectoryPage />} />
<Route path="/portal/profile" element={<PatientPortalProfilePage />} />
<Route path="/portal/bills" element={<PatientPortalInvoicesPage />} />
<Route path="/portal/bills/:id" element={<InvoiceDetailPage />} />
<Route path="/portal/invoices" element={<PatientPortalInvoicesPage />} />
<Route path="/portal/invoices/:id" element={<InvoiceDetailPage />} />
<Route path="/portal/payments/return" element={<OnlinePaymentReturnPage />} />
<Route
  path="/portal/*"
  element={<ModuleShellPlaceholder eyebrow="Patient Portal" title="Patient Module" />}
/>
                    {/* Shared Routes */}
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