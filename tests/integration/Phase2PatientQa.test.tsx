import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { App } from '@/App';
import { ToastProvider } from '@/app/toast/ToastContext';
import { AuthProvider } from '@/features/auth/context/AuthContext';
import { PatientCreatePage } from '@/features/patients/pages/PatientCreatePage';
import * as authApi from '@/api/auth';
import * as patientsApi from '@/api/patients';
import type { Role } from '@/types/api';

function mountFullAppAt(
  route: string,
  user: {
    id: number;
    name: string;
    email: string;
    roles: Role[];
    permissions: string[];
  },
) {
  vi.spyOn(authApi, 'fetchCurrentUser').mockResolvedValueOnce(user);
  window.history.pushState({}, '', route);
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });

  return render(
    <QueryClientProvider client={client}>
      <App />
    </QueryClientProvider>,
  );
}

describe('Phase 2 QA: T-04 Cross-Patient Isolation, Duplicates & Under-18 Guardian (P2-T7)', () => {
  it('T-04: blocks a patient from opening another patient record via /reception/patients/:id or /admin/patients/:id', async () => {
    const fetchPatientSpy = vi.spyOn(patientsApi, 'fetchPatient');

    const patientAccount = {
      id: 9,
      name: 'Ali Raza',
      email: 'ali.patient@example.com',
      roles: ['patient'] as Role[],
      permissions: ['appointments.view', 'prescriptions.view', 'invoices.view'],
    };

    // Attempt to access another patient's profile under /reception/patients/1
    const { unmount } = mountFullAppAt('/reception/patients/1', patientAccount);
    expect(await screen.findByText(/Access Denied/i)).toBeInTheDocument();
    expect(fetchPatientSpy).not.toHaveBeenCalled();
    unmount();

    // Attempt to access another patient's profile under /admin/patients/1
    const adminAttempt = mountFullAppAt('/admin/patients/1', patientAccount);
    expect(await screen.findByText(/Access Denied/i)).toBeInTheDocument();
    expect(fetchPatientSpy).not.toHaveBeenCalled();
    adminAttempt.unmount();
  });

  it('T-04: ensures /portal/profile loads only the authenticated patient own profile without ID parameters', async () => {
    const myProfileSpy = vi.spyOn(patientsApi, 'fetchMyPatientProfile').mockResolvedValueOnce({
      id: 2,
      patient_number: 'P-2026-000002',
      user_id: 9,
      name: 'Ali Raza',
      date_of_birth: '1998-08-20',
      gender: 'male',
      blood_group: 'A+',
      phone: '03001234567',
    });

    const { unmount } = mountFullAppAt('/portal/profile', {
      id: 9,
      name: 'Ali Raza',
      email: 'ali.patient@example.com',
      roles: ['patient'],
      permissions: ['appointments.view', 'prescriptions.view', 'invoices.view'],
    });

    expect(await screen.findByText('P-2026-000002')).toBeInTheDocument();
    expect(myProfileSpy).toHaveBeenCalledTimes(1);
    unmount();
  });

  it('enforces guardian_name and guardian_phone for patients under 18 before calling createPatient', async () => {
    vi.spyOn(authApi, 'fetchCurrentUser').mockResolvedValueOnce({
      id: 3,
      name: 'Sara Reception',
      email: 'sara@hms.test',
      roles: ['receptionist'],
      permissions: ['patients.view', 'patients.create'],
    });

    vi.spyOn(patientsApi, 'checkDuplicatePatients').mockResolvedValue({
      has_duplicates: false,
      duplicates: [],
    });

    const createSpy = vi.spyOn(patientsApi, 'createPatient').mockResolvedValueOnce({
      id: 15,
      patient_number: 'P-2026-000015',
      name: 'Zainab Tariq',
      date_of_birth: '2012-06-15',
      gender: 'female',
      phone: '+923001234567',
      guardian_name: 'Tariq Mahmood',
      guardian_phone: '+923219876543',
    });

    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });

    render(
      <QueryClientProvider client={client}>
        <ToastProvider>
          <AuthProvider>
            <MemoryRouter initialEntries={['/reception/patients/new']}>
              <Routes>
                <Route path="/reception/patients/new" element={<PatientCreatePage />} />
                <Route path="/reception/patients" element={<div>Patients Directory</div>} />
              </Routes>
            </MemoryRouter>
          </AuthProvider>
        </ToastProvider>
      </QueryClientProvider>,
    );

    // Fill minor patient details without guardian info
    fireEvent.change(await screen.findByLabelText(/^Full Name/i), {
      target: { value: 'Zainab Tariq' },
    });
    fireEvent.change(screen.getByLabelText(/^Date of Birth/i), {
      target: { value: '2012-06-15' },
    });
    fireEvent.change(screen.getByLabelText(/^Primary Phone/i), {
      target: { value: '+923001234567' },
    });

    fireEvent.click(screen.getByRole('button', { name: /Register Patient/i }));

    // Client-side Zod validation blocks submission and displays guardian errors
    expect(
      await screen.findByText(/Guardian name is required for patients under 18\./i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Guardian phone is required for patients under 18\./i),
    ).toBeInTheDocument();
    expect(createSpy).not.toHaveBeenCalled();

    // Fill guardian fields and resubmit
    fireEvent.change(screen.getByLabelText(/Guardian Full Name/i), {
      target: { value: 'Tariq Mahmood' },
    });
    fireEvent.change(screen.getByLabelText(/Guardian Phone/i), {
      target: { value: '+923219876543' },
    });

    fireEvent.click(screen.getByRole('button', { name: /Register Patient/i }));

    await waitFor(() => {
      expect(createSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          name: 'Zainab Tariq',
          date_of_birth: '2012-06-15',
          guardian_name: 'Tariq Mahmood',
          guardian_phone: '+923219876543',
        }),
      );
    });
  });

  it('detects duplicate patient by national_id/phone and allows force_create when confirmed', async () => {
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
          id: 1,
          patient_number: 'P-2026-000001',
          name: 'Usman Tariq',
          date_of_birth: '1994-05-14',
          gender: 'male',
          phone: '03001112233',
          national_id: '34101-1234567-1',
        },
      ],
    });

    const createSpy = vi.spyOn(patientsApi, 'createPatient').mockResolvedValueOnce({
      id: 16,
      patient_number: 'P-2026-000016',
      name: 'Usman Tariq',
      date_of_birth: '1994-05-14',
      gender: 'male',
      phone: '03001112233',
    });

    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });

    render(
      <QueryClientProvider client={client}>
        <ToastProvider>
          <AuthProvider>
            <MemoryRouter initialEntries={['/reception/patients/new']}>
              <Routes>
                <Route path="/reception/patients/new" element={<PatientCreatePage />} />
                <Route path="/reception/patients" element={<div>Patients Directory</div>} />
              </Routes>
            </MemoryRouter>
          </AuthProvider>
        </ToastProvider>
      </QueryClientProvider>,
    );

    fireEvent.change(await screen.findByLabelText(/^Full Name/i), {
      target: { value: 'Usman Tariq' },
    });
    fireEvent.change(screen.getByLabelText(/^Date of Birth/i), {
      target: { value: '1994-05-14' },
    });
    fireEvent.change(screen.getByLabelText(/^Primary Phone/i), {
      target: { value: '03001112233' },
    });

    fireEvent.click(screen.getByRole('button', { name: /Register Patient/i }));

    expect(await screen.findByText(/Potential Duplicate Patient Found/i)).toBeInTheDocument();
    expect(createSpy).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: /Register as New Patient Anyway/i }));

    await waitFor(() => {
      expect(createSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          name: 'Usman Tariq',
          force_create: true,
        }),
      );
    });
  });
});