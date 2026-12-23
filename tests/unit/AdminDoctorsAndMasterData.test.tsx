import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { ToastProvider } from '@/app/toast/ToastContext';
import { AuthProvider } from '@/features/auth/context/AuthContext';
import { AdminDoctorsListPage } from '@/features/doctors/pages/AdminDoctorsListPage';
import { AdminDoctorCreatePage } from '@/features/doctors/pages/AdminDoctorCreatePage';
import { DepartmentsPage } from '@/features/doctors/pages/DepartmentsPage';
import * as authApi from '@/api/auth';
import * as doctorsApi from '@/api/doctors';
import * as settingsApi from '@/api/settings';
import { NormalizedApiError } from '@/api/client';

describe('Admin Doctor Screens & Master Data (P3-T6)', () => {
  it('creates a new doctor (user + profile) from the Admin create form', async () => {
    vi.spyOn(authApi, 'fetchCurrentUser').mockResolvedValueOnce({
      id: 1,
      name: 'System Admin',
      email: 'admin@hms.test',
      roles: ['admin'],
      permissions: ['doctors.view', 'doctors.create', 'doctors.update', 'settings.view'],
    });

    vi.spyOn(doctorsApi, 'fetchDepartments').mockResolvedValueOnce([
      { id: 1, name: 'Heart & Vascular', code: 'CARD', is_active: true },
    ]);
    vi.spyOn(doctorsApi, 'fetchSpecializations').mockResolvedValueOnce([
      { id: 2, name: 'Cardiology', department_id: 1, is_active: true },
    ]);

    const createSpy = vi.spyOn(doctorsApi, 'createDoctor').mockResolvedValueOnce({
      id: 10,
      name: 'Nadia Farooq',
      specialization: 'Cardiology',
      consultation_fee: 2500,
      slot_duration_minutes: 15,
    });

    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });

    render(
      <QueryClientProvider client={client}>
        <ToastProvider>
          <AuthProvider>
            <MemoryRouter initialEntries={['/admin/doctors/new']}>
              <Routes>
                <Route path="/admin/doctors/new" element={<AdminDoctorCreatePage />} />
                <Route path="/admin/doctors" element={<div>Doctors List</div>} />
              </Routes>
            </MemoryRouter>
          </AuthProvider>
        </ToastProvider>
      </QueryClientProvider>,
    );

    fireEvent.change(await screen.findByLabelText(/Full Name/i), {
      target: { value: 'Nadia Farooq' },
    });
    fireEvent.change(screen.getByLabelText(/Login Email/i), {
      target: { value: 'nadia@medicore.test' },
    });
    fireEvent.change(screen.getByLabelText(/Phone Number/i), {
      target: { value: '+923001234567' },
    });
    fireEvent.change(screen.getByLabelText(/Temporary Password/i), {
      target: { value: 'DoctorPass123!' },
    });
    fireEvent.change(screen.getByLabelText(/Specialization Title/i), {
      target: { value: 'Cardiology' },
    });
    fireEvent.change(screen.getByLabelText(/Medical License \/ PMDC No\./i), {
      target: { value: 'PMDC-49102-P' },
    });

    fireEvent.click(screen.getByRole('button', { name: /Create Doctor Profile/i }));

    await waitFor(() => {
      expect(createSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          name: 'Nadia Farooq',
          email: 'nadia@medicore.test',
          phone: '+923001234567',
          specialization: 'Cardiology',
          license_number: 'PMDC-49102-P',
        }),
      );
    });
  });

  it('shows confirmation dialog and surfaces backend conflict error when deactivating a doctor fails', async () => {
    vi.spyOn(authApi, 'fetchCurrentUser').mockResolvedValueOnce({
      id: 1,
      name: 'System Admin',
      email: 'admin@hms.test',
      roles: ['admin'],
      permissions: ['doctors.view', 'doctors.deactivate', 'settings.view'],
    });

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

    vi.spyOn(doctorsApi, 'fetchDoctors').mockResolvedValueOnce({
      items: [
        {
          id: 4,
          name: 'Kamran Siddiqui',
          specialization: 'Cardiology',
          consultation_fee: 2500,
          slot_duration_minutes: 15,
          is_active: true,
        },
      ],
      meta: { page: 1, per_page: 15, total: 1, last_page: 1 },
    });

    vi.spyOn(doctorsApi, 'deactivateDoctor').mockRejectedValueOnce(
      new NormalizedApiError(409, {
        code: 'CONFLICT',
        message: 'Doctor has 3 upcoming scheduled appointments and cannot be deactivated.',
      }),
    );

    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });

    render(
      <QueryClientProvider client={client}>
        <ToastProvider>
          <AuthProvider>
            <MemoryRouter initialEntries={['/admin/doctors']}>
              <Routes>
                <Route path="/admin/doctors" element={<AdminDoctorsListPage />} />
              </Routes>
            </MemoryRouter>
          </AuthProvider>
        </ToastProvider>
      </QueryClientProvider>,
    );

    fireEvent.click(await screen.findByRole('button', { name: /Deactivate/i }));
    expect(await screen.findByText(/Deactivate Doctor Profile/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Confirm Deactivation/i }));

    expect(
      await screen.findByText(
        /Doctor has 3 upcoming scheduled appointments and cannot be deactivated\./i,
      ),
    ).toBeInTheDocument();
  });

  it('creates a new department in the master-data screen', async () => {
    vi.spyOn(authApi, 'fetchCurrentUser').mockResolvedValueOnce({
      id: 1,
      name: 'System Admin',
      email: 'admin@hms.test',
      roles: ['admin'],
      permissions: ['settings.view'],
    });

    vi.spyOn(doctorsApi, 'fetchDepartments').mockResolvedValue([]);
    const createDeptSpy = vi.spyOn(doctorsApi, 'createDepartment').mockResolvedValueOnce({
      id: 5,
      name: 'Neurology',
      code: 'NEUR',
      is_active: true,
    });

    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });

    render(
      <QueryClientProvider client={client}>
        <ToastProvider>
          <AuthProvider>
            <MemoryRouter initialEntries={['/admin/doctors/departments']}>
              <Routes>
                <Route path="/admin/doctors/departments" element={<DepartmentsPage />} />
              </Routes>
            </MemoryRouter>
          </AuthProvider>
        </ToastProvider>
      </QueryClientProvider>,
    );

    const addButtons = await screen.findAllByRole('button', { name: /New Department/i });
    fireEvent.click(addButtons[0]);

    fireEvent.change(await screen.findByLabelText(/Department Name/i), {
      target: { value: 'Neurology' },
    });
    fireEvent.change(screen.getByLabelText(/Short Code/i), { target: { value: 'NEUR' } });

    fireEvent.click(screen.getByRole('button', { name: /Create Department/i }));

    await waitFor(() => {
      expect(createDeptSpy).toHaveBeenCalledWith(
        expect.objectContaining({ name: 'Neurology', code: 'NEUR' }),
      );
    });
  });
});