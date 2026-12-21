import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { ToastProvider } from '@/app/toast/ToastContext';
import { AuthProvider } from '@/features/auth/context/AuthContext';
import { PatientsListPage } from '@/features/patients/pages/PatientsListPage';
import { PatientCreatePage } from '@/features/patients/pages/PatientCreatePage';
import * as authApi from '@/api/auth';
import * as patientsApi from '@/api/patients';

describe('Patient Registration & Search UI (P2-T4)', () => {
  it('renders searchable patient directory with patient numbers and portal status', async () => {
    vi.spyOn(authApi, 'fetchCurrentUser').mockResolvedValueOnce({
      id: 3,
      name: 'Sara Reception',
      email: 'sara@hms.test',
      roles: ['receptionist'],
      permissions: ['patients.view', 'patients.create', 'patients.update'],
    });

    vi.spyOn(patientsApi, 'fetchPatients').mockResolvedValueOnce({
      items: [
        {
          id: 12,
          patient_number: 'P-2026-000012',
          name: 'Bilal Ahmed',
          date_of_birth: '1994-05-14',
          gender: 'male',
          blood_group: 'O+',
          phone: '+923001112233',
          user_id: null,
        },
      ],
      meta: { page: 1, per_page: 15, total: 1, last_page: 1 },
    });

    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });

    render(
      <QueryClientProvider client={client}>
        <ToastProvider>
          <AuthProvider>
            <MemoryRouter initialEntries={['/reception/patients']}>
              <Routes>
                <Route path="/reception/patients" element={<PatientsListPage />} />
              </Routes>
            </MemoryRouter>
          </AuthProvider>
        </ToastProvider>
      </QueryClientProvider>,
    );

    expect(await screen.findByText('P-2026-000012')).toBeInTheDocument();
    expect(screen.getByText('Bilal Ahmed')).toBeInTheDocument();
    expect(screen.getByText('Walk-in Only')).toBeInTheDocument();
  });

  it('opens the duplicate-warning dialog when potential duplicates are detected during registration', async () => {
    vi.spyOn(authApi, 'fetchCurrentUser').mockResolvedValueOnce({
      id: 3,
      name: 'Sara Reception',
      email: 'sara@hms.test',
      roles: ['receptionist'],
      permissions: ['patients.view', 'patients.create'],
    });

    vi.spyOn(patientsApi, 'checkDuplicatePatients').mockResolvedValueOnce({
      has_duplicates: true,
      duplicates: [
        {
          id: 12,
          patient_number: 'P-2026-000012',
          name: 'Bilal Ahmed',
          date_of_birth: '1994-05-14',
          gender: 'male',
          phone: '+923001112233',
        },
      ],
    });

    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });

    render(
      <QueryClientProvider client={client}>
        <ToastProvider>
          <AuthProvider>
            <MemoryRouter initialEntries={['/reception/patients/new']}>
              <Routes>
                <Route path="/reception/patients/new" element={<PatientCreatePage />} />
              </Routes>
            </MemoryRouter>
          </AuthProvider>
        </ToastProvider>
      </QueryClientProvider>,
    );

    fireEvent.change(await screen.findByLabelText(/^Full Name/i), {
      target: { value: 'Bilal Ahmed' },
    });
    fireEvent.change(screen.getByLabelText(/^Date of Birth/i), {
      target: { value: '1994-05-14' },
    });
    fireEvent.change(screen.getByLabelText(/^Primary Phone/i), {
      target: { value: '+923001112233' },
    });

    fireEvent.click(screen.getByRole('button', { name: /Register Patient/i }));

    await waitFor(() => {
      expect(screen.getByText(/Potential Duplicate Patient Found/i)).toBeInTheDocument();
      expect(screen.getByText('P-2026-000012')).toBeInTheDocument();
    });
  });
});