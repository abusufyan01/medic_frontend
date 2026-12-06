import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { ThemeProvider } from '@/app/theme/ThemeContext';
import { ToastProvider } from '@/app/toast/ToastContext';
import { AuthProvider } from '@/features/auth/context/AuthContext';
import { ProtectedRoute } from '@/features/auth/components/ProtectedRoute';
import { PermissionRoute } from '@/features/auth/components/PermissionRoute';
import { AppLayout } from '@/components/layout/AppLayout';
import { ForbiddenPage } from '@/app/ForbiddenPage';
import * as authApi from '@/api/auth';

function renderLayoutForUser(
  initialPath: string,
  user: { id: number; name: string; email: string; roles: Array<'admin' | 'receptionist' | 'doctor' | 'accountant' | 'patient'>; permissions: string[] },
) {
  vi.spyOn(authApi, 'fetchCurrentUser').mockResolvedValueOnce(user);
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });

  return render(
    <QueryClientProvider client={client}>
      <ThemeProvider>
        <ToastProvider>
          <AuthProvider>
            <MemoryRouter initialEntries={[initialPath]}>
              <Routes>
                <Route path="/403" element={<ForbiddenPage />} />
                <Route element={<ProtectedRoute />}>
                  <Route element={<AppLayout />}>
                    <Route path="/reception" element={<div>Reception Home</div>} />
                    <Route
                      path="/admin/users"
                      element={
                        <PermissionRoute permission="users.view">
                          <div>Admin Users</div>
                        </PermissionRoute>
                      }
                    />
                  </Route>
                </Route>
              </Routes>
            </MemoryRouter>
          </AuthProvider>
        </ToastProvider>
      </ThemeProvider>
    </QueryClientProvider>,
  );
}

describe('Layouts and Role Navigation (P1-T9)', () => {
  it('renders only permitted navigation items for a Receptionist and blocks Admin routes with 403', async () => {
    renderLayoutForUser('/reception', {
      id: 3,
      name: 'Sara Reception',
      email: 'sara@hms.test',
      roles: ['receptionist'],
      permissions: ['patients.view', 'appointments.view', 'admissions.view', 'invoices.view', 'doctors.view'],
    });

    expect(await screen.findByText('Reception Home')).toBeInTheDocument();
    expect(screen.getByText('Billing & Counter')).toBeInTheDocument();
    expect(screen.queryByText('User Management')).not.toBeInTheDocument();
    expect(screen.queryByText('Audit Logs')).not.toBeInTheDocument();
  });

  it('redirects Receptionist to 403 when navigating directly to /admin/users', async () => {
    renderLayoutForUser('/admin/users', {
      id: 3,
      name: 'Sara Reception',
      email: 'sara@hms.test',
      roles: ['receptionist'],
      permissions: ['patients.view', 'appointments.view'],
    });

    expect(await screen.findByText(/Access Denied/i)).toBeInTheDocument();
  });
});