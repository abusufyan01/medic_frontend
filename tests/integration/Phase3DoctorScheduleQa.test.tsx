import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { AxiosError, AxiosHeaders } from 'axios';
import { describe, expect, it, vi } from 'vitest';
import { App } from '@/App';
import { ToastProvider } from '@/app/toast/ToastContext';
import { AuthProvider } from '@/features/auth/context/AuthContext';
import { DoctorSchedulePage } from '@/features/doctors/pages/DoctorSchedulePage';
import * as authApi from '@/api/auth';
import * as doctorsApi from '@/api/doctors';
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

describe('Phase 3 QA: Slot Boundaries, Leaves, Past Times & Doctor RBAC (P3-T8)', () => {
  it('enforces slot boundary validation (start_time < end_time) and leave date-range/past-date errors in UI & API', async () => {
    vi.spyOn(authApi, 'fetchCurrentUser').mockResolvedValueOnce({
      id: 7,
      name: 'Kamran Siddiqui',
      email: 'kamran@medicore.test',
      roles: ['doctor'],
      permissions: ['appointments.view'],
    });

    vi.spyOn(doctorsApi, 'fetchMyDoctorProfile').mockResolvedValueOnce({
      id: 4,
      user_id: 7,
      name: 'Kamran Siddiqui',
      specialization: 'Cardiology',
      consultation_fee: 2500,
      slot_duration_minutes: 15,
    });

    vi.spyOn(doctorsApi, 'fetchDoctorSchedules').mockResolvedValueOnce([
      {
        day_of_week: 1,
        start_time: '09:00:00',
        end_time: '12:00:00',
        slot_duration_minutes: 15,
        is_active: true,
      },
    ]);

    vi.spyOn(doctorsApi, 'fetchDoctorLeaves').mockResolvedValueOnce([]);

    const saveScheduleSpy = vi.spyOn(doctorsApi, 'saveDoctorSchedules');
    const createLeaveSpy = vi
      .spyOn(doctorsApi, 'createDoctorLeave')
      .mockRejectedValueOnce(
        new AxiosError('Validation failed', 'ERR_BAD_REQUEST', undefined, undefined, {
          status: 422,
          statusText: 'Unprocessable Content',
          headers: {},
          config: { headers: new AxiosHeaders() },
          data: {
            error: {
              code: 'VALIDATION_FAILED',
              message: 'Leave start date cannot be in the past.',
            },
          },
        }),
      );

    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });

    render(
      <QueryClientProvider client={client}>
        <ToastProvider>
          <AuthProvider>
            <MemoryRouter initialEntries={['/doctor/availability']}>
              <Routes>
                <Route path="/doctor/availability" element={<DoctorSchedulePage />} />
              </Routes>
            </MemoryRouter>
          </AuthProvider>
        </ToastProvider>
      </QueryClientProvider>,
    );

    // 1. Slot boundary check: end_time equal to or before start_time must block save
    const mondayEndInput = await screen.findByLabelText(/Monday end time/i);
    fireEvent.change(mondayEndInput, { target: { value: '09:00' } });
    fireEvent.click(screen.getByRole('button', { name: /Save Weekly Schedule/i }));

    expect(
      await screen.findByText(/Monday: End time must be later than start time\./i),
    ).toBeInTheDocument();
    expect(saveScheduleSpy).not.toHaveBeenCalled();

    // 2. Leave inverted date range check (end_date < start_date)
    fireEvent.change(screen.getByLabelText(/Start Date/i), { target: { value: '2026-12-25' } });
    fireEvent.change(screen.getByLabelText(/End Date/i), { target: { value: '2026-12-20' } });
    fireEvent.click(screen.getByRole('button', { name: /Add Leave/i }));

    expect(
      await screen.findByText(/End date cannot be earlier than start date\./i),
    ).toBeInTheDocument();
    expect(createLeaveSpy).not.toHaveBeenCalled();

    // 3. Past leave date rejected by backend API (422) surfaces cleanly in UI
    fireEvent.change(screen.getByLabelText(/Start Date/i), { target: { value: '2020-01-10' } });
    fireEvent.change(screen.getByLabelText(/End Date/i), { target: { value: '2020-01-11' } });
    fireEvent.click(screen.getByRole('button', { name: /Add Leave/i }));

    expect(
      await screen.findByText(/Leave start date cannot be in the past\./i),
    ).toBeInTheDocument();
  });

  it('verifies Receptionist can view doctors on /reception/doctors but cannot access /admin/doctors/new', async () => {
    const receptionistUser = {
      id: 3,
      name: 'Sara Reception',
      email: 'sara@hms.test',
      roles: ['receptionist'] as Role[],
      permissions: ['patients.view', 'appointments.view', 'appointments.create'],
    };

    vi.spyOn(doctorsApi, 'fetchDoctors').mockResolvedValueOnce({
      items: [
        {
          id: 1,
          name: 'Kamran Siddiqui',
          specialization: 'Cardiology',
          consultation_fee: 2500,
          next_available_slot: '2026-12-24 at 09:00',
        },
      ],
      meta: { page: 1, per_page: 12, total: 1, last_page: 1 },
    });

    // Receptionist CAN view doctor directory
    const viewRun = mountFullAppAt('/reception/doctors', receptionistUser);
    expect(await screen.findByText('Dr. Kamran Siddiqui')).toBeInTheDocument();
    viewRun.unmount();

    // Receptionist CANNOT create doctors (/admin/doctors/new -> 403 Access Denied)
    const createAttempt = mountFullAppAt('/admin/doctors/new', receptionistUser);
    await waitFor(() => {
      expect(screen.getByText(/Access Denied/i)).toBeInTheDocument();
    });
    createAttempt.unmount();
  });

  it('verifies Admin with doctors.create permission can open /admin/doctors/new', async () => {
    vi.spyOn(doctorsApi, 'fetchDepartments').mockResolvedValueOnce([]);
    vi.spyOn(doctorsApi, 'fetchSpecializations').mockResolvedValueOnce([]);

    const adminRun = mountFullAppAt('/admin/doctors/new', {
      id: 1,
      name: 'System Admin',
      email: 'admin@hms.test',
      roles: ['admin'],
      permissions: ['doctors.view', 'doctors.create', 'doctors.update', 'settings.view'],
    });

    expect(await screen.findByRole('heading', { name: /Add New Doctor/i })).toBeInTheDocument();
    adminRun.unmount();
  });
});