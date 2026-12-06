import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { AuthProvider } from '@/features/auth/context/AuthContext';
import { ProtectedRoute } from '@/features/auth/components/ProtectedRoute';
import { PermissionRoute } from '@/features/auth/components/PermissionRoute';
import { Can } from '@/features/auth/components/Can';
import * as authApi from '@/api/auth';

function renderWithAuth(initialEntries: string[]) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <AuthProvider>
        <MemoryRouter initialEntries={initialEntries}>
          <Routes>
            <Route path="/login" element={<div>Login Screen</div>} />
            <Route path="/403" element={<div>Forbidden 403 Screen</div>} />
            <Route element={<ProtectedRoute />}>
              <Route
                path="/secret"
                element={
                  <PermissionRoute permission="users.view">
                    <div>Admin Users Content</div>
                  </PermissionRoute>
                }
              />
              <Route
                path="/can-test"
                element={
                  <div>
                    <Can permission="invoices.create">
                      <button type="button">Create Invoice</button>
                    </Can>
                  </div>
                }
              />
            </Route>
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    </QueryClientProvider>,
  );
}

describe('Auth Guards & Permission Helpers (P1-T8)', () => {
  it('redirects unauthenticated guests to /login', async () => {
    vi.spyOn(authApi, 'fetchCurrentUser').mockRejectedValueOnce(new Error('401'));
    renderWithAuth(['/secret']);
    expect(await screen.findByText('Login Screen')).toBeInTheDocument();
  });

  it('redirects authenticated users lacking permission to /403', async () => {
    vi.spyOn(authApi, 'fetchCurrentUser').mockResolvedValueOnce({
      id: 2,
      name: 'Receptionist User',
      email: 'rec@hms.test',
      roles: ['receptionist'],
      permissions: ['patients.view'],
    });
    renderWithAuth(['/secret']);
    expect(await screen.findByText('Forbidden 403 Screen')).toBeInTheDocument();
  });

  it('renders protected content and <Can> children when permission is granted', async () => {
    vi.spyOn(authApi, 'fetchCurrentUser').mockResolvedValueOnce({
      id: 1,
      name: 'Admin User',
      email: 'admin@hms.test',
      roles: ['admin'],
      permissions: ['users.view', 'invoices.create'],
    });
    renderWithAuth(['/can-test']);
    expect(await screen.findByRole('button', { name: 'Create Invoice' })).toBeInTheDocument();
  });
});