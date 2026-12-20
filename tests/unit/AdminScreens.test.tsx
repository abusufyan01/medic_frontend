import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { ToastProvider } from '@/app/toast/ToastContext';
import { AuthProvider } from '@/features/auth/context/AuthContext';
import { UsersListPage } from '@/features/users/pages/UsersListPage';
import * as authApi from '@/api/auth';
import * as usersApi from '@/api/users';

describe('Admin Screens (P1-T10)', () => {
  it('renders user table rows and New User action when users.create is permitted', async () => {
    vi.spyOn(authApi, 'fetchCurrentUser').mockResolvedValueOnce({
      id: 1,
      name: 'Super Admin',
      email: 'admin@hms.test',
      roles: ['admin'],
      permissions: ['users.view', 'users.create', 'users.update', 'users.deactivate'],
    });

    vi.spyOn(usersApi, 'fetchUsers').mockResolvedValueOnce({
      items: [
        {
          id: 1,
          name: 'Super Admin',
          email: 'admin@hms.test',
          is_active: true,
          roles: ['admin'],
          created_at: '2026-12-01T10:00:00Z',
        },
      ],
      meta: { page: 1, per_page: 15, total: 1, last_page: 1 },
    });

    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });

    render(
      <QueryClientProvider client={client}>
        <ToastProvider>
          <AuthProvider>
            <MemoryRouter>
              <UsersListPage />
            </MemoryRouter>
          </AuthProvider>
        </ToastProvider>
      </QueryClientProvider>,
    );

    expect(await screen.findByText('admin@hms.test')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /New User/i })).toBeInTheDocument();
  });
});