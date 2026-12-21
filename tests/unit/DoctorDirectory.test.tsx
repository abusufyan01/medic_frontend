import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { ToastProvider } from '@/app/toast/ToastContext';
import { AuthProvider } from '@/features/auth/context/AuthContext';
import { DoctorsDirectoryPage } from '@/features/doctors/pages/DoctorsDirectoryPage';
import * as authApi from '@/api/auth';
import * as doctorsApi from '@/api/doctors';
import * as settingsApi from '@/api/settings';

const MOCK_DOCTORS: doctorsApi.DoctorRecord[] = [
  {
    id: 1,
    doctor_number: 'DOC-001',
    name: 'Kamran Siddiqui',
    specialization: 'Cardiology',
    qualifications: 'MBBS, FCPS (Cardiology)',
    experience_years: 12,
    consultation_fee: 2500,
    schedules: [
      { day_of_week: 1, start_time: '09:00:00', end_time: '14:00:00', is_active: true },
      { day_of_week: 3, start_time: '09:00:00', end_time: '14:00:00', is_active: true },
    ],
    next_available_slot: '2026-12-22 at 09:30',
  },
  {
    id: 2,
    doctor_number: 'DOC-002',
    name: 'Ayesha Malik',
    specialization: 'Dermatology',
    qualifications: 'MBBS, MCPS',
    experience_years: 7,
    consultation_fee: 1800,
    schedules: [
      { day_of_week: 2, start_time: '14:00:00', end_time: '18:00:00', is_active: true },
    ],
    next_available_slot: '2026-12-23 at 14:00',
  },
];

describe('Doctor Directory UI (P3-T5)', () => {
  it('displays doctor cards with fee, weekly schedule, and next available slot in Patient Portal and filters by specialization', async () => {
    vi.spyOn(authApi, 'fetchCurrentUser').mockResolvedValueOnce({
      id: 9,
      name: 'Ali Raza',
      email: 'ali.patient@example.com',
      roles: ['patient'],
      permissions: ['appointments.view', 'appointments.create'],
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

    vi.spyOn(doctorsApi, 'fetchDoctors').mockResolvedValue({
      items: MOCK_DOCTORS,
      meta: { page: 1, per_page: 12, total: 2, last_page: 1 },
    });

    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });

    render(
      <QueryClientProvider client={client}>
        <ToastProvider>
          <AuthProvider>
            <MemoryRouter initialEntries={['/portal/doctors']}>
              <Routes>
                <Route path="/portal/doctors" element={<DoctorsDirectoryPage />} />
              </Routes>
            </MemoryRouter>
          </AuthProvider>
        </ToastProvider>
      </QueryClientProvider>,
    );

    expect(await screen.findByText('Dr. Kamran Siddiqui')).toBeInTheDocument();
    expect(screen.getByText('Dr. Ayesha Malik')).toBeInTheDocument();
    expect(screen.getByText('PKR 2,500')).toBeInTheDocument();
    expect(screen.getByText('2026-12-22 at 09:30')).toBeInTheDocument();
    expect(screen.getByText('Mon')).toBeInTheDocument();
    expect(screen.getByText('Wed')).toBeInTheDocument();

    // Filter by Cardiology specialization
    fireEvent.change(screen.getByLabelText(/Filter by specialization/i), {
      target: { value: 'Cardiology' },
    });

    await waitFor(() => {
      expect(screen.getByText('Dr. Kamran Siddiqui')).toBeInTheDocument();
      expect(screen.queryByText('Dr. Ayesha Malik')).not.toBeInTheDocument();
    });
  });

  it('reuses the directory cleanly inside the Reception workspace', async () => {
    vi.spyOn(authApi, 'fetchCurrentUser').mockResolvedValueOnce({
      id: 3,
      name: 'Sara Reception',
      email: 'sara@hms.test',
      roles: ['receptionist'],
      permissions: ['appointments.view', 'appointments.create'],
    });

    vi.spyOn(doctorsApi, 'fetchDoctors').mockResolvedValue({
      items: [MOCK_DOCTORS[0]],
      meta: { page: 1, per_page: 12, total: 1, last_page: 1 },
    });

    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });

    render(
      <QueryClientProvider client={client}>
        <ToastProvider>
          <AuthProvider>
            <MemoryRouter initialEntries={['/reception/doctors']}>
              <Routes>
                <Route path="/reception/doctors" element={<DoctorsDirectoryPage />} />
              </Routes>
            </MemoryRouter>
          </AuthProvider>
        </ToastProvider>
      </QueryClientProvider>,
    );

    expect(await screen.findByText('Dr. Kamran Siddiqui')).toBeInTheDocument();
    const bookLink = screen.getByRole('link', { name: /Book Appointment/i });
    expect(bookLink).toHaveAttribute('href', '/reception/appointments/book?doctor_id=1');
  });
});