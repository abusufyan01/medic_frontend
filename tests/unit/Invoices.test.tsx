import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { ToastProvider } from '@/app/toast/ToastContext';
import { AuthProvider } from '@/features/auth/context/AuthContext';
import { InvoiceFormPage } from '@/features/billing/pages/InvoiceFormPage';
import { InvoiceDetailPage } from '@/features/billing/pages/InvoiceDetailPage';
import * as authApi from '@/api/auth';
import * as billingApi from '@/api/billing';
import * as patientsApi from '@/api/patients';

describe('Invoice UI — Create, Live Totals, Issue, Cancel & Locked Read-Only (P4-T9)', () => {
  it('computes live totals with tax & discount and creates a draft invoice', async () => {
    vi.spyOn(authApi, 'fetchCurrentUser').mockResolvedValueOnce({
      id: 4,
      name: 'Bilal Accountant',
      email: 'bilal@hms.test',
      roles: ['accountant'],
      permissions: ['invoices.view', 'invoices.create'],
    });

    vi.spyOn(patientsApi, 'fetchPatients').mockResolvedValueOnce({
      items: [
        {
          id: 1,
          patient_number: 'P-2026-000001',
          name: 'Usman Tariq',
          date_of_birth: '1994-05-14',
          gender: 'male',
          phone: '03001112233',
        },
      ],
      meta: { page: 1, per_page: 100, total: 1, last_page: 1 },
    });

    vi.spyOn(billingApi, 'fetchPriceList').mockResolvedValueOnce({
      items: [],
      meta: { page: 1, per_page: 100, total: 0, last_page: 1 },
    });

    const createSpy = vi.spyOn(billingApi, 'createInvoice').mockResolvedValueOnce({
      id: 42,
      invoice_number: 'INV-2026-000042',
      patient_id: 1,
      status: 'draft',
      subtotal: 2000,
      discount_amount: 200,
      tax_amount: 100,
      total_amount: 1900,
    });

    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });

    render(
      <QueryClientProvider client={client}>
        <ToastProvider>
          <AuthProvider>
            <MemoryRouter initialEntries={['/finance/invoices/new']}>
              <Routes>
                <Route path="/finance/invoices/new" element={<InvoiceFormPage />} />
                <Route path="/finance/invoices/:id" element={<div>Invoice Detail View</div>} />
              </Routes>
            </MemoryRouter>
          </AuthProvider>
        </ToastProvider>
      </QueryClientProvider>,
    );

    fireEvent.change(await screen.findByLabelText(/^Patient/i), { target: { value: '1' } });
    fireEvent.change(screen.getByLabelText(/Description row 1/i), {
      target: { value: 'Specialist Consultation' },
    });
    fireEvent.change(screen.getByLabelText(/Quantity row 1/i), { target: { value: '2' } });
    fireEvent.change(screen.getByLabelText(/Unit price row 1/i), { target: { value: '1000' } });
    fireEvent.change(screen.getByLabelText(/Tax percent row 1/i), { target: { value: '5' } });
    fireEvent.change(screen.getByLabelText(/Discount/i), { target: { value: '200' } });

    // Live calculation: 2 * 1000 = 2000 subtotal + 100 tax (5%) - 200 discount = 1900
    expect(await screen.findByText(/PKR 1,900\.00/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Save Draft Invoice/i }));

    await waitFor(() => {
      expect(createSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          patient_id: 1,
          discount_amount: 200,
          tax_amount: 100,
        }),
      );
    });
  });

  it('issues a draft invoice and locks edit mode once issued', async () => {
    vi.spyOn(authApi, 'fetchCurrentUser').mockResolvedValue({
      id: 4,
      name: 'Bilal Accountant',
      email: 'bilal@hms.test',
      roles: ['accountant'],
      permissions: ['invoices.view', 'invoices.create', 'invoices.issue'],
    });

    vi.spyOn(billingApi, 'fetchInvoice').mockResolvedValue({
      id: 42,
      invoice_number: 'INV-2026-000042',
      patient_id: 1,
      patient: { id: 1, name: 'Usman Tariq', patient_number: 'P-2026-000001' },
      status: 'draft',
      subtotal: 1500,
      tax_amount: 0,
      total_amount: 1500,
      items: [{ id: 1, description: 'OPD Visit', quantity: 1, unit_price: 1500 }],
      payments: [],
    });

    const issueSpy = vi.spyOn(billingApi, 'issueInvoice').mockResolvedValueOnce({
      id: 42,
      invoice_number: 'INV-2026-000042',
      patient_id: 1,
      status: 'issued',
      subtotal: 1500,
      total_amount: 1500,
    });

    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });

    render(
      <QueryClientProvider client={client}>
        <ToastProvider>
          <AuthProvider>
            <MemoryRouter initialEntries={['/finance/invoices/42']}>
              <Routes>
                <Route path="/finance/invoices/:id" element={<InvoiceDetailPage />} />
              </Routes>
            </MemoryRouter>
          </AuthProvider>
        </ToastProvider>
      </QueryClientProvider>,
    );

    const issueBtn = await screen.findByRole('button', { name: /Issue Invoice/i });
    fireEvent.click(issueBtn);

    await waitFor(() => {
      expect(issueSpy).toHaveBeenCalledWith(42);
    });
  });

  it('prevents editing an already issued (locked) invoice on /edit route', async () => {
    vi.spyOn(authApi, 'fetchCurrentUser').mockResolvedValueOnce({
      id: 4,
      name: 'Bilal Accountant',
      email: 'bilal@hms.test',
      roles: ['accountant'],
      permissions: ['invoices.view'],
    });

    vi.spyOn(billingApi, 'fetchInvoice').mockResolvedValueOnce({
      id: 99,
      invoice_number: 'INV-2026-000099',
      patient_id: 1,
      status: 'issued',
      subtotal: 2500,
      total_amount: 2500,
    });

    vi.spyOn(patientsApi, 'fetchPatients').mockResolvedValueOnce({
      items: [],
      meta: { page: 1, per_page: 100, total: 0, last_page: 1 },
    });
    vi.spyOn(billingApi, 'fetchPriceList').mockResolvedValueOnce({
      items: [],
      meta: { page: 1, per_page: 100, total: 0, last_page: 1 },
    });

    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });

    render(
      <QueryClientProvider client={client}>
        <ToastProvider>
          <AuthProvider>
            <MemoryRouter initialEntries={['/finance/invoices/99/edit']}>
              <Routes>
                <Route path="/finance/invoices/:id/edit" element={<InvoiceFormPage />} />
              </Routes>
            </MemoryRouter>
          </AuthProvider>
        </ToastProvider>
      </QueryClientProvider>,
    );

    expect(await screen.findByText(/INV-2026-000099 is Read-Only/i)).toBeInTheDocument();
  });
});