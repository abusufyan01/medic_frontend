import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { ToastProvider } from '@/app/toast/ToastContext';
import { AuthProvider } from '@/features/auth/context/AuthContext';
import { PatientProfilePage } from '@/features/patients/pages/PatientProfilePage';
import * as authApi from '@/api/auth';
import * as patientsApi from '@/api/patients';

describe('Patient Profile UI (P2-T5)', () => {
  it('renders profile header details, empty states across all 5 tabs, and Admin deactivate modal', async () => {
    vi.spyOn(authApi, 'fetchCurrentUser').mockResolvedValueOnce({
      id: 1,
      name: 'System Admin',
      email: 'admin@hms.test',
      roles: ['admin'],
      permissions: ['patients.view', 'patients.update', 'patients.deactivate'],
    });

    vi.spyOn(patientsApi, 'fetchPatient').mockResolvedValueOnce({
      id: 5,
      patient_number: 'P-2026-000005',
      name: 'Subhan Ali',
      date_of_birth: '2000-05-10',
      gender: 'male',
      blood_group: 'B+',
      phone: '+92312345678',
      emergency_contact_name: 'Asghar Ali',
      emergency_contact_phone: '+92300000000',
      emergency_contact_relation: 'Father',
      allergies: 'Penicillin',
      is_active: true,
    });

    vi.spyOn(patientsApi, 'fetchPatientTabItems').mockResolvedValue([]);

    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });

    render(
      <QueryClientProvider client={client}>
        <ToastProvider>
          <AuthProvider>
            <MemoryRouter initialEntries={['/admin/patients/5']}>
              <Routes>
                <Route path="/admin/patients/:id" element={<PatientProfilePage />} />
                <Route path="/admin/patients" element={<div>Patients Directory</div>} />
              </Routes>
            </MemoryRouter>
          </AuthProvider>
        </ToastProvider>
      </QueryClientProvider>,
    );

    // Header assertions
    expect(await screen.findByText('Subhan Ali')).toBeInTheDocument();
    expect(screen.getByText('P-2026-000005')).toBeInTheDocument();
    expect(screen.getByText(/\+92312345678/)).toBeInTheDocument();
    expect(screen.getByText(/Asghar Ali/)).toBeInTheDocument();

    // Default Appointments empty state
    expect(await screen.findByText(/No appointments found/i)).toBeInTheDocument();

    // Switch through remaining 4 tabs and verify empty states
    fireEvent.click(screen.getByRole('tab', { name: /Admissions/i }));
    expect(await screen.findByText(/No inpatient admissions/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: /Invoices/i }));
    expect(await screen.findByText(/No invoices issued/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: /Prescriptions/i }));
    expect(await screen.findByText(/No prescriptions recorded/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: /Medical History/i }));
    expect(await screen.findByText(/No medical history entries/i)).toBeInTheDocument();

    // Verify Admin Deactivate confirmation modal
    fireEvent.click(screen.getByRole('button', { name: /Deactivate Patient/i }));
    await waitFor(() => {
      expect(screen.getByText(/Deactivate Patient Record/i)).toBeInTheDocument();
    });
  });
});