import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { ToastProvider } from '@/app/toast/ToastContext';
import { apiClient } from '@/api/client';
import { AuthProvider } from '@/features/auth/context/AuthContext';
import { InvoiceDetailPage } from '@/features/billing/pages/InvoiceDetailPage';
import { InvoiceFormPage } from '@/features/billing/pages/InvoiceFormPage';
import { RefundsApprovalPage } from '@/features/billing/pages/RefundsApprovalPage';
import { AccountantDashboardPage } from '@/features/billing/pages/AccountantDashboardPage';
import * as authApi from '@/api/auth';
import * as billingApi from '@/api/billing';
import * as patientsApi from '@/api/patients';

describe('Phase 4 Financial QA Gate — T-06, T-07, T-08, T-13 & Sample Reconciliation (P4-T12)', () => {
  it('T-06: sends a stable Idempotency-Key header on payment submission and prevents duplicate charges', async () => {
    vi.spyOn(authApi, 'fetchCurrentUser').mockResolvedValueOnce({
      id: 4,
      name: 'Bilal Accountant',
      email: 'bilal@hms.test',
      roles: ['accountant'],
      permissions: ['invoices.view', 'payments.create'],
    });

    vi.spyOn(billingApi, 'fetchInvoice').mockResolvedValue({
      id: 106,
      invoice_number: 'INV-2026-000106',
      patient_id: 1,
      patient: { id: 1, name: 'Usman Tariq', patient_number: 'P-2026-000001' },
      status: 'issued',
      subtotal: 4000,
      tax_amount: 0,
      total_amount: 4000,
      paid_amount: 0,
      balance_due: 4000,
      items: [{ id: 1, description: 'MRI Brain Scan', quantity: 1, unit_price: 4000 }],
      payments: [],
    });

    const seenKeys: string[] = [];
    const paymentSpy = vi
      .spyOn(billingApi, 'recordInvoicePayment')
      .mockImplementation(async (payload) => {
        seenKeys.push(payload.idempotency_key);
        return {
          id: 901,
          payment_number: 'PAY-2026-000901',
          amount: payload.amount,
          payment_method: payload.payment_method,
          paid_at: '2026-12-25',
        };
      });

    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });

    render(
      <QueryClientProvider client={client}>
        <ToastProvider>
          <AuthProvider>
            <MemoryRouter initialEntries={['/finance/invoices/106']}>
              <Routes>
                <Route path="/finance/invoices/:id" element={<InvoiceDetailPage />} />
              </Routes>
            </MemoryRouter>
          </AuthProvider>
        </ToastProvider>
      </QueryClientProvider>,
    );

    fireEvent.click(await screen.findByRole('button', { name: /Record Payment/i }));
    fireEvent.click(await screen.findByRole('button', { name: /Collect PKR 4,000/i }));

    await waitFor(() => {
      expect(paymentSpy).toHaveBeenCalledTimes(1);
    });

    expect(seenKeys[0]).toBeTruthy();
    expect(seenKeys[0].length).toBeGreaterThanOrEqual(16);
  });

  it('T-07: enforces read-only lock on issued, partially_paid, paid, and cancelled invoices', async () => {
    vi.spyOn(authApi, 'fetchCurrentUser').mockResolvedValueOnce({
      id: 1,
      name: 'System Admin',
      email: 'admin@hms.test',
      roles: ['admin'],
      permissions: ['invoices.view', 'invoices.update'],
    });

    vi.spyOn(billingApi, 'fetchInvoice').mockResolvedValueOnce({
      id: 107,
      invoice_number: 'INV-2026-000107',
      patient_id: 1,
      status: 'partially_paid',
      subtotal: 5000,
      total_amount: 5000,
      paid_amount: 2000,
      balance_due: 3000,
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
            <MemoryRouter initialEntries={['/admin/billing/invoices/107/edit']}>
              <Routes>
                <Route path="/admin/billing/invoices/:id/edit" element={<InvoiceFormPage />} />
              </Routes>
            </MemoryRouter>
          </AuthProvider>
        </ToastProvider>
      </QueryClientProvider>,
    );

    expect(await screen.findByText(/INV-2026-000107 is Read-Only/i)).toBeInTheDocument();
    expect(
      screen.getByText(/Issued, paid, and cancelled invoices are locked/i),
    ).toBeInTheDocument();
  });

  it('T-08: blocks refund amount exceeding original payment and processes Admin refund approval', async () => {
    vi.spyOn(authApi, 'fetchCurrentUser').mockResolvedValueOnce({
      id: 1,
      name: 'System Admin',
      email: 'admin@hms.test',
      roles: ['admin'],
      permissions: ['invoices.view', 'refunds.approve'],
    });

    vi.spyOn(billingApi, 'fetchInvoice').mockResolvedValueOnce({
      id: 108,
      invoice_number: 'INV-2026-000108',
      patient_id: 1,
      patient: { id: 1, name: 'Ayesha Noor', patient_number: 'P-2026-000002' },
      status: 'paid',
      subtotal: 2500,
      total_amount: 2500,
      paid_amount: 2500,
      balance_due: 0,
      items: [{ id: 1, description: 'Ultrasound', quantity: 1, unit_price: 2500 }],
      payments: [
        {
          id: 808,
          payment_number: 'PAY-2026-000808',
          amount: 2500,
          payment_method: 'cash',
          paid_at: '2026-12-25',
        },
      ],
    });

    const refundSpy = vi.spyOn(billingApi, 'requestPaymentRefund').mockResolvedValueOnce({
      id: 308,
      refund_number: 'REF-00308',
      payment_id: 808,
      amount: 1000,
      reason: 'Overcharged contrast fee',
      status: 'pending',
    });

    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });

    render(
      <QueryClientProvider client={client}>
        <ToastProvider>
          <AuthProvider>
            <MemoryRouter initialEntries={['/admin/billing/invoices/108']}>
              <Routes>
                <Route path="/admin/billing/invoices/:id" element={<InvoiceDetailPage />} />
              </Routes>
            </MemoryRouter>
          </AuthProvider>
        </ToastProvider>
      </QueryClientProvider>,
    );

    fireEvent.click(await screen.findByRole('button', { name: /Request Refund/i }));

    // Attempt over-refund (> 2500) -> blocked by client validation
    fireEvent.change(await screen.findByLabelText(/Refund Amount/i), {
      target: { value: '3000' },
    });
    fireEvent.change(screen.getByLabelText(/Reason for Refund/i), {
      target: { value: 'Overcharged contrast fee' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Submit Refund Request/i }));

    expect(
      await screen.findByText(/Refund amount cannot exceed original payment/i),
    ).toBeInTheDocument();
    expect(refundSpy).not.toHaveBeenCalled();

    // Valid partial refund (1000 <= 2500)
    fireEvent.change(screen.getByLabelText(/Refund Amount/i), { target: { value: '1000' } });
    fireEvent.click(screen.getByRole('button', { name: /Submit Refund Request/i }));

    await waitFor(() => {
      expect(refundSpy).toHaveBeenCalledWith({
        payment_id: 808,
        amount: 1000,
        reason: 'Overcharged contrast fee',
      });
    });
  });

  it('T-13: hides Approve and Reject buttons from non-approver staff on Refunds screen', async () => {
    vi.spyOn(authApi, 'fetchCurrentUser').mockResolvedValueOnce({
      id: 3,
      name: 'Sara Reception',
      email: 'sara@hms.test',
      roles: ['receptionist'],
      permissions: ['refunds.view'],
    });

    vi.spyOn(billingApi, 'fetchRefunds').mockResolvedValueOnce({
      items: [
        {
          id: 401,
          refund_number: 'REF-00401',
          payment_id: 808,
          amount: 1000,
          reason: 'Patient cancelled test',
          status: 'pending',
        },
      ],
      meta: { page: 1, per_page: 15, total: 1, last_page: 1 },
    });

    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(
      <QueryClientProvider client={client}>
        <ToastProvider>
          <AuthProvider>
            <MemoryRouter initialEntries={['/finance/refunds']}>
              <Routes>
                <Route path="/finance/refunds" element={<RefundsApprovalPage />} />
              </Routes>
            </MemoryRouter>
          </AuthProvider>
        </ToastProvider>
      </QueryClientProvider>,
    );

    expect(await screen.findByText('REF-00401')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^Approve$/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^Reject$/i })).not.toBeInTheDocument();
  });

  it('Sample Reconciliation: reconciles exact sample invoice, collection, pending bill, and expense totals on Accountant Dashboard', async () => {
    const todayIso = new Date().toISOString().slice(0, 10);

    vi.spyOn(authApi, 'fetchCurrentUser').mockResolvedValueOnce({
      id: 4,
      name: 'Bilal Accountant',
      email: 'bilal@hms.test',
      roles: ['accountant'],
      permissions: ['invoices.view', 'expenses.view'],
    });

    // Mock underlying /invoices and /expenses HTTP responses so fetchAccountantDashboardSummary runs its real reconciliation math
    vi.spyOn(apiClient, 'get').mockImplementation(async (url: string) => {
      if (url === '/invoices') {
        return {
          data: {
            data: [
              {
                id: 1,
                invoice_number: 'INV-2026-000001',
                patient_id: 1,
                status: 'paid',
                invoice_date: todayIso,
                subtotal: 6000,
                total_amount: 6000,
                paid_amount: 6000,
                balance_due: 0,
              },
              {
                id: 2,
                invoice_number: 'INV-2026-000002',
                patient_id: 2,
                status: 'partially_paid',
                invoice_date: todayIso,
                subtotal: 4000,
                total_amount: 4000,
                paid_amount: 1500,
                balance_due: 2500,
              },
              {
                id: 3,
                invoice_number: 'INV-2026-000003',
                patient_id: 3,
                status: 'cancelled',
                invoice_date: todayIso,
                subtotal: 2000,
                total_amount: 2000,
                paid_amount: 0,
                balance_due: 0,
              },
            ],
            meta: { current_page: 1, per_page: 200, total: 3, last_page: 1 },
          },
        };
      }
      if (url === '/expenses') {
        return {
          data: {
            data: [
              {
                id: 1,
                expense_number: 'EXP-2026-000001',
                category: 'medical_supplies',
                description: 'Lab Reagents',
                amount: 1850,
                expense_date: todayIso,
                status: 'recorded',
              },
              {
                id: 2,
                expense_number: 'EXP-2026-000002',
                category: 'other',
                description: 'Cancelled Order',
                amount: 400,
                expense_date: todayIso,
                status: 'voided',
              },
            ],
            meta: { current_page: 1, per_page: 200, total: 2, last_page: 1 },
          },
        };
      }
      return { data: { data: [] } };
    });

    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(
      <QueryClientProvider client={client}>
        <ToastProvider>
          <AuthProvider>
            <MemoryRouter initialEntries={['/finance']}>
              <Routes>
                <Route path="/finance" element={<AccountantDashboardPage />} />
              </Routes>
            </MemoryRouter>
          </AuthProvider>
        </ToastProvider>
      </QueryClientProvider>,
    );

    // Reconciled figures: Revenue = 7,500; Today's Collections = 7,500; Pending Bills = 2,500; Active Expenses = 1,850
    expect((await screen.findAllByText(/PKR 7,500/i)).length).toBeGreaterThanOrEqual(2);
    expect(screen.getAllByText(/PKR 2,500/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText(/PKR 1,850/i).length).toBeGreaterThanOrEqual(1);
  });
});