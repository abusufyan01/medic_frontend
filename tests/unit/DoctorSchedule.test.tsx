import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { ToastProvider } from '@/app/toast/ToastContext';
import { AuthProvider } from '@/features/auth/context/AuthContext';
import { DoctorSchedulePage } from '@/features/doctors/pages/DoctorSchedulePage';
import * as authApi from '@/api/auth';
import * as doctorsApi from '@/api/doctors';

describe('Doctor Schedule & Leave Screens (P3-T7)', () => {
  it('allows a doctor to update weekly availability and add/remove leaves on /doctor/availability', async () => {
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
      slot_duration_minutes: 20,
    });

    vi.spyOn(doctorsApi, 'fetchDoctorSchedules').mockResolvedValueOnce([
      { day_of_week: 1, start_time: '09:00:00', end_time: '14:00:00', slot_duration_minutes: 20, is_active: true },
    ]);

    vi.spyOn(doctorsApi, 'fetchDoctorLeaves').mockResolvedValueOnce([
      { id: 11, doctor_id: 4, start_date: '2026-12-28', end_date: '2026-12-29', reason: 'Conference' },
    ]);

    const saveScheduleSpy = vi.spyOn(doctorsApi, 'saveDoctorSchedules').mockResolvedValueOnce([]);
    const createLeaveSpy = vi.spyOn(doctorsApi, 'createDoctorLeave').mockResolvedValueOnce({
      id: 12,
      doctor_id: 4,
      start_date: '2027-01-05',
      end_date: '2027-01-06',
      reason: 'Annual Leave',
    });
    const deleteLeaveSpy = vi.spyOn(doctorsApi, 'deleteDoctorLeave').mockResolvedValueOnce();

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

    expect(
      await screen.findByText(/Dr\. Kamran Siddiqui — Availability & Leaves/i),
    ).toBeInTheDocument();

    // Save weekly availability
    fireEvent.click(screen.getByRole('button', { name: /Save Weekly Schedule/i }));
    await waitFor(() => {
      expect(saveScheduleSpy).toHaveBeenCalledWith(4, expect.any(Array));
    });

    // Add a leave entry
    fireEvent.change(screen.getByLabelText(/Start Date/i), { target: { value: '2027-01-05' } });
    fireEvent.change(screen.getByLabelText(/End Date/i), { target: { value: '2027-01-06' } });
    fireEvent.change(screen.getByLabelText(/Reason/i), { target: { value: 'Annual Leave' } });
    fireEvent.click(screen.getByRole('button', { name: /Add Leave/i }));

    await waitFor(() => {
      expect(createLeaveSpy).toHaveBeenCalledWith(4, {
        start_date: '2027-01-05',
        end_date: '2027-01-06',
        reason: 'Annual Leave',
      });
    });

    // Remove existing leave entry
    fireEvent.click(screen.getByRole('button', { name: /Remove leave 2026-12-28/i }));
    await waitFor(() => {
      expect(deleteLeaveSpy).toHaveBeenCalledWith(4, 11);
    });
  });

  it('allows an Admin to open and manage any doctor schedule via /admin/doctors/:id/schedule', async () => {
    vi.spyOn(authApi, 'fetchCurrentUser').mockResolvedValueOnce({
      id: 1,
      name: 'System Admin',
      email: 'admin@hms.test',
      roles: ['admin'],
      permissions: ['doctors.view', 'doctors.update'],
    });

    vi.spyOn(doctorsApi, 'fetchDoctor').mockResolvedValueOnce({
      id: 9,
      name: 'Ayesha Malik',
      specialization: 'Dermatology',
      consultation_fee: 1800,
      slot_duration_minutes: 15,
    });
    vi.spyOn(doctorsApi, 'fetchDoctorSchedules').mockResolvedValueOnce([]);
    vi.spyOn(doctorsApi, 'fetchDoctorLeaves').mockResolvedValueOnce([]);

    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });

    render(
      <QueryClientProvider client={client}>
        <ToastProvider>
          <AuthProvider>
            <MemoryRouter initialEntries={['/admin/doctors/9/schedule']}>
              <Routes>
                <Route path="/admin/doctors/:id/schedule" element={<DoctorSchedulePage />} />
              </Routes>
            </MemoryRouter>
          </AuthProvider>
        </ToastProvider>
      </QueryClientProvider>,
    );

    expect(
      await screen.findByText(/Dr\. Ayesha Malik — Availability & Leaves/i),
    ).toBeInTheDocument();
    expect(screen.getByText(/Back to Doctor Roster/i)).toBeInTheDocument();
  });
});