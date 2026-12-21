import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { NormalizedApiError } from '@/api/client';
import { describe, expect, it, vi } from 'vitest';
import { ToastProvider } from '@/app/toast/ToastContext';
import { AuthProvider } from '@/features/auth/context/AuthContext';
import { PatientPortalProfilePage } from '@/features/patients/pages/PatientPortalProfilePage';
import * as authApi from '@/api/auth';
import * as patientsApi from '@/api/patients';

describe('Patient Portal Self-Profile UI (P2-T6)', () => {
  it('renders read-only identity fields, updates permitted contact fields, and displays 422 server field errors', async () => {
    vi.spyOn(authApi, 'fetchCurrentUser').mockResolvedValueOnce({
      id: 9,
      name: 'Ali Raza',
      email: 'ali.patient@example.com',
      roles: ['patient'],
      permissions: ['appointments.view', 'prescriptions.view', 'invoices.view'],
    });

    vi.spyOn(patientsApi, 'fetchMyPatientProfile').mockResolvedValueOnce({
      id: 2,
      patient_number: 'P-2026-000002',
      user_id: 9,
      name: 'Ali Raza',
      date_of_birth: '1998-08-20',
      gender: 'male',
      blood_group: 'A+',
      phone: '03001234567',
      email: 'ali.patient@example.com',
      city: 'Lahore',
      address: 'Model Town',
      emergency_contact_name: 'Hamza Raza',
      emergency_contact_phone: '03009998877',
      emergency_contact_relation: 'Brother',
      allergies: 'Dust',
    });

   const updateSpy = vi
      .spyOn(patientsApi, 'updateMyPatientProfile')
      .mockRejectedValueOnce(
        new NormalizedApiError(422, {
          code: 'VALIDATION_FAILED',
          message: 'The phone format is invalid.',
          fields: {
            phone: ['The phone number is already registered to another account.'],
          },
        }),
      )
      .mockResolvedValueOnce({
        id: 2,
        patient_number: 'P-2026-000002',
        user_id: 9,
        name: 'Ali Raza',
        date_of_birth: '1998-08-20',
        gender: 'male',
        blood_group: 'A+',
        phone: '+923001234567',
        email: 'ali.patient@example.com',
        city: 'Gujranwala',
        address: 'Civil Lines',
        emergency_contact_name: 'Hamza Raza',
        emergency_contact_phone: '03009998877',
        emergency_contact_relation: 'Brother',
      });

    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });

    render(
      <QueryClientProvider client={client}>
        <ToastProvider>
          <AuthProvider>
            <MemoryRouter initialEntries={['/portal/profile']}>
              <Routes>
                <Route path="/portal/profile" element={<PatientPortalProfilePage />} />
              </Routes>
            </MemoryRouter>
          </AuthProvider>
        </ToastProvider>
      </QueryClientProvider>,
    );

    // Read-only identity section renders without editable inputs for name/DOB/gender
    expect(await screen.findByText('P-2026-000002')).toBeInTheDocument();
    expect(screen.getByText('Ali Raza')).toBeInTheDocument();
    expect(screen.queryByLabelText(/^Full Name/i)).not.toBeInTheDocument();

    // Trigger 422 server field error on phone
    const phoneInput = screen.getByLabelText(/Phone Number/i);
    fireEvent.change(phoneInput, { target: { value: '03000000000' } });
    fireEvent.click(screen.getByRole('button', { name: /Save Contact Details/i }));

    expect(
      await screen.findByText(/The phone number is already registered to another account\./i),
    ).toBeInTheDocument();

    // Fix phone & update city, then submit cleanly
    fireEvent.change(phoneInput, { target: { value: '+923001234567' } });
    fireEvent.change(screen.getByLabelText(/^City/i), { target: { value: 'Gujranwala' } });
    fireEvent.click(screen.getByRole('button', { name: /Save Contact Details/i }));

    await waitFor(() => {
      expect(updateSpy).toHaveBeenLastCalledWith(
        expect.objectContaining({
          phone: '+923001234567',
          city: 'Gujranwala',
        }),
      );
    });
  });
});