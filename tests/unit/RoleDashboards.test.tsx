import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { App } from '@/App';
import * as authApi from '@/api/auth';
import type { Role } from '@/types/api';

describe('Role Dashboard Shells & Post-Login Redirects (P1-T11)', () => {
  const cases: Array<{ role: Role; expectedHeading: RegExp }> = [
    { role: 'admin', expectedHeading: /Clinical Overview/i },
    { role: 'receptionist', expectedHeading: /Manage front-desk patient registrations/i },
    { role: 'doctor', expectedHeading: /Review today's patient queue/i },
    { role: 'accountant', expectedHeading: /Track hospital revenue collections/i },
    { role: 'patient', expectedHeading: /View your upcoming appointments/i },
  ];

  it.each(cases)(
    'redirects $role user to their dedicated dashboard after login',
    async ({ role, expectedHeading }) => {
      vi.spyOn(authApi, 'fetchCurrentUser').mockRejectedValueOnce(new Error('Unauthenticated'));
      vi.spyOn(authApi, 'loginRequest').mockResolvedValueOnce({
        id: 10,
        name: 'Test User',
        email: `${role}@hms.test`,
        roles: [role],
        permissions: [],
      });

      window.history.pushState({}, '', '/login');

      render(<App />);

      const emailInput = await screen.findByLabelText(/Email/i);
      const passwordInput = screen.getByLabelText(/^Password$/i, { selector: 'input' });
      fireEvent.change(emailInput, { target: { value: `${role}@hms.test` } });
      fireEvent.change(passwordInput, { target: { value: 'Password123!' } });
      fireEvent.click(screen.getByRole('button', { name: /Sign in/i }));

      await waitFor(() => {
        expect(screen.getByText(expectedHeading)).toBeInTheDocument();
      });
    },
  );
});