import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { describe, expect, it, vi } from 'vitest';
import { App } from '@/App';
import * as authApi from '@/api/auth';
import * as usersApi from '@/api/users';
import * as settingsApi from '@/api/settings';
import * as auditApi from '@/api/auditLogs';
import type { Role } from '@/types/api';

function mountAtRoute(
  route: string,
  user: {
    id: number;
    name: string;
    email: string;
    roles: Role[];
    permissions: string[];
  } | null,
) {
  if (user) {
    vi.spyOn(authApi, 'fetchCurrentUser').mockResolvedValueOnce(user);
  } else {
    vi.spyOn(authApi, 'fetchCurrentUser').mockRejectedValueOnce(new Error('Unauthenticated'));
  }

  window.history.pushState({}, '', route);
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });

  return render(
    <QueryClientProvider client={client}>
      <App />
    </QueryClientProvider>,
  );
}

describe('Phase 1 Route Coverage & Role Matrix QA (P1-T12)', () => {
  it('redirects unauthenticated visitors on protected routes to /login', async () => {
    mountAtRoute('/admin/users', null);
    expect(await screen.findByText(/Sign in to your account/i)).toBeInTheDocument();
  });

  it('renders 404 Not Found page for unknown routes', async () => {
    mountAtRoute('/this-route-does-not-exist', {
      id: 1,
      name: 'Admin User',
      email: 'admin@hms.test',
      roles: ['admin'],
      permissions: ['users.view'],
    });
    expect(await screen.findByText(/Page not found/i)).toBeInTheDocument();
  });

  const nonAdminRoles: Array<{ role: Role; permissions: string[] }> = [
    { role: 'receptionist', permissions: ['patients.view', 'appointments.view', 'admissions.view'] },
    { role: 'doctor', permissions: ['appointments.view', 'prescriptions.view', 'medical_records.view'] },
    { role: 'accountant', permissions: ['invoices.view', 'expenses.view', 'reports.financial'] },
    { role: 'patient', permissions: ['appointments.view', 'prescriptions.view', 'invoices.view'] },
  ];

  const restrictedAdminRoutes = [
    '/admin/users',
    '/admin/roles',
    '/admin/settings',
    '/admin/audit-logs',
  ];

  it.each(nonAdminRoles)(
    'blocks $role from all Phase 1 admin routes with 403 Access Denied',
    async ({ role, permissions }) => {
      for (const path of restrictedAdminRoutes) {
        const { unmount } = mountAtRoute(path, {
          id: 20,
          name: `Test ${role}`,
          email: `${role}@hms.test`,
          roles: [role],
          permissions,
        });

        expect(await screen.findByText(/Access Denied/i)).toBeInTheDocument();
        unmount();
      }
    },
  );

  it('allows Admin to access all Phase 1 admin screens (/users, /roles, /settings, /audit-logs)', async () => {
    const adminUser = {
      id: 1,
      name: 'System Admin',
      email: 'admin@hms.test',
      roles: ['admin'] as Role[],
      permissions: [
        'users.view',
        'users.create',
        'users.update',
        'users.deactivate',
        'roles.view',
        'settings.view',
        'settings.manage',
        'audit_logs.view',
      ],
    };

    vi.spyOn(usersApi, 'fetchUsers').mockResolvedValue({
      items: [],
      meta: { page: 1, per_page: 15, total: 0, last_page: 1 },
    });
    vi.spyOn(usersApi, 'fetchRoles').mockResolvedValue([
      { id: 1, name: 'admin', permissions: ['users.view', 'settings.manage'] },
    ]);
    vi.spyOn(settingsApi, 'fetchSettings').mockResolvedValue({
      hospital_name: 'MediCore General Hospital',
      currency: 'PKR',
      timezone: 'Asia/Karachi',
      tax_rate: 0,
      slot_hold_minutes: 10,
      cancellation_cutoff_hours: 24,
      discount_approval_limit_percent: 10,
      refund_approval_limit_amount: 5000,
      require_clearance_before_discharge: true,
    });
    vi.spyOn(auditApi, 'fetchAuditLogs').mockResolvedValue({
      items: [],
      meta: { page: 1, per_page: 20, total: 0, last_page: 1 },
    });

    const routeExpectations: Array<{ path: string; heading: RegExp }> = [
      { path: '/admin/users', heading: /User Management/i },
      { path: '/admin/roles', heading: /Roles & Permissions/i },
      { path: '/admin/settings', heading: /Hospital Settings/i },
      { path: '/admin/audit-logs', heading: /Audit Log Viewer/i },
    ];

    for (const { path, heading } of routeExpectations) {
      const { unmount } = mountAtRoute(path, adminUser);
      expect(await screen.findByRole('heading', { name: heading })).toBeInTheDocument();
      unmount();
    }
  });
});