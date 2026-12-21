import { fireEvent, render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { apiClient } from '@/api/client';
import { ToastProvider } from '@/app/toast/ToastContext';
import { AuthProvider } from '@/features/auth/context/AuthContext';
import { AuditLogsPage } from '@/features/audit/pages/AuditLogsPage';
import * as authApi from '@/api/auth';
import * as auditApi from '@/api/auditLogs';

describe('Phase 1 Cookie Auth Config & Audit Log QA (P1-T12)', () => {
  it('configures Axios with Sanctum cookie credentials and XSRF header forwarding', () => {
    expect(apiClient.defaults.withCredentials).toBe(true);
    expect(apiClient.defaults.withXSRFToken).toBe(true);
    expect(apiClient.defaults.headers['Accept']).toBe('application/json');
  });

  it('displays login, failed_login, and user_created audit trail entries with diff modal', async () => {
    vi.spyOn(authApi, 'fetchCurrentUser').mockResolvedValueOnce({
      id: 1,
      name: 'Super Admin',
      email: 'admin@hms.test',
      roles: ['admin'],
      permissions: ['audit_logs.view'],
    });

    vi.spyOn(auditApi, 'fetchAuditLogs').mockResolvedValueOnce({
      items: [
        {
          id: 101,
          user_id: 1,
          user: { id: 1, name: 'Super Admin', email: 'admin@hms.test' },
          action: 'auth.login',
          entity_type: 'User',
          entity_id: 1,
          ip_address: '127.0.0.1',
          old_values: null,
          new_values: { ip: '127.0.0.1' },
          created_at: '2026-12-21T07:30:00Z',
        },
        {
          id: 102,
          user_id: null,
          user: null,
          action: 'auth.failed_login',
          entity_type: 'User',
          entity_id: null,
          ip_address: '127.0.0.1',
          reason: 'Invalid credentials for unknown@hms.test',
          old_values: null,
          new_values: { email: 'unknown@hms.test' },
          created_at: '2026-12-21T07:32:00Z',
        },
        {
          id: 103,
          user_id: 1,
          user: { id: 1, name: 'Super Admin', email: 'admin@hms.test' },
          action: 'user.created',
          entity_type: 'User',
          entity_id: 14,
          ip_address: '127.0.0.1',
          old_values: null,
          new_values: { name: 'Sara Desk', email: 'sara@hms.test', roles: ['receptionist'] },
          created_at: '2026-12-21T07:35:00Z',
        },
      ],
      meta: { page: 1, per_page: 20, total: 3, last_page: 1 },
    });

    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });

    render(
      <QueryClientProvider client={client}>
        <ToastProvider>
          <AuthProvider>
            <MemoryRouter>
              <AuditLogsPage />
            </MemoryRouter>
          </AuthProvider>
        </ToastProvider>
      </QueryClientProvider>,
    );

    expect(await screen.findByText('auth.login')).toBeInTheDocument();
    expect(screen.getByText('auth.failed_login')).toBeInTheDocument();
    expect(screen.getByText('user.created')).toBeInTheDocument();

    // Inspect the user.created audit diff modal
    const inspectButtons = screen.getAllByRole('button', { name: /Inspect/i });
    fireEvent.click(inspectButtons[2]);

    expect(await screen.findByText(/Audit Entry #103/i)).toBeInTheDocument();
    expect(screen.getByText(/sara@hms.test/i)).toBeInTheDocument();
  });
});