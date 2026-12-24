import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { ToastProvider } from '@/app/toast/ToastContext';
import { AuthProvider } from '@/features/auth/context/AuthContext';
import { InvoiceDetailPage } from '@/features/billing/pages/InvoiceDetailPage';
import { RefundsApprovalPage } from '@/features/billing/pages/RefundsApprovalPage';
import { PatientPortalInvoicesPage } from '@/features/billing/pages/PatientPortalInvoicesPage';
import { OnlinePaymentReturnPage } from '@/features/billing/pages/OnlinePaymentReturnPage';
import * as authApi from '@/api/auth';
import * as billingApi from '@/api/billing';

describe('Payments, Receipts, Refunds & Online Checkout UI (P4-T10)', () => {
  it('records an idempotent payment with Idempotency-Key and opens the receipt modal', async () => {
    vi.spyOn(authApi, 'fetchCurrentUser').mockResolvedValueOnce({
      id: 4,
      name: 'Bilal Accountant',
      email: 'bilal@hms.test',
      roles: ['accountant'],
      permissions: ['invoices.view', 'payments.create'],
    });

    vi.spyOn(billingApi, 'fetchInvoice').mockResolvedValue({
      id: 50,
      invoice_number: 'INV-2026-000050',
      patient_id: 1,
      patient: { id: 1, name: 'Usman Tariq', patient_number: 'P-2026-000001' },
      status: 'issued',
      subtotal: 2000,
      tax_amount: 0,
      total_amount: 2000,
      paid_amount: 0,
      balance_due: 2000,
      items: [{ id: 1, description: 'Lab Panel', quantity: 1, unit_price: 2000 }],
      payments: [],
    });

    const recordSpy = vi.spyOn(billingApi, 'recordInvoicePayment').mockResolvedValueOnce({
      id: 701,
      payment_number: 'PAY-2026-000701',
      amount: 2000,
      payment_method: 'card',
      reference_number: 'POS-991',
      paid_at: '2026-12-23',
    });

    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });

    render(
      <QueryClientProvider client={client}>
        <ToastProvider>
          <AuthProvider>
            <MemoryRouter initialEntries={['/finance/invoices/50']}>
              <Routes>
                <Route path="/finance/invoices/:id" element={<InvoiceDetailPage />} />
              </Routes>
            </MemoryRouter>
          </AuthProvider>
        </ToastProvider>
      </QueryClientProvider>,
    );

    fireEvent.click(await screen.findByRole('button', { name: /Record Payment/i }));
    fireEvent.change(await screen.findByLabelText(/Payment Method/i), {
      target: { value: 'card' },
    });
    fireEvent.change(screen.getByLabelText(/Transaction \/ POS Reference/i), {
      target: { value: 'POS-991' },
    });

    fireEvent.click(screen.getByRole('button', { name: /Collect PKR 2,000/i }));

    await waitFor(() => {
      expect(recordSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          invoice_id: 50,
          amount: 2000,
          payment_method: 'card',
          reference_number: 'POS-991',
          idempotency_key: expect.any(String),
        }),
      );
    });

    expect(
      await screen.findByText(/Official Payment Receipt — PAY-2026-000701/i),
    ).toBeInTheDocument();
  });

  it('allows Admin to approve a pending refund request on /admin/billing/refunds', async () => {
    vi.spyOn(authApi, 'fetchCurrentUser').mockResolvedValueOnce({
      id: 1,
      name: 'System Admin',
      email: 'admin@hms.test',
      roles: ['admin'],
      permissions: ['refunds.approve'],
    });

    vi.spyOn(billingApi, 'fetchRefunds').mockResolvedValueOnce({
      items: [
        {
          id: 15,
          refund_number: 'REF-00015',
          payment_id: 701,
          amount: 500,
          reason: 'Duplicate test charge',
          status: 'pending',
        },
      ],
      meta: { page: 1, per_page: 15, total: 1, last_page: 1 },
    });

    const approveSpy = vi.spyOn(billingApi, 'approveRefund').mockResolvedValueOnce({
      id: 15,
      refund_number: 'REF-00015',
      payment_id: 701,
      amount: 500,
      reason: 'Duplicate test charge',
      status: 'approved',
    });

    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });

    render(
      <QueryClientProvider client={client}>
        <ToastProvider>
          <AuthProvider>
            <MemoryRouter initialEntries={['/admin/billing/refunds']}>
              <Routes>
                <Route path="/admin/billing/refunds" element={<RefundsApprovalPage />} />
              </Routes>
            </MemoryRouter>
          </AuthProvider>
        </ToastProvider>
      </QueryClientProvider>,
    );

    fireEvent.click(await screen.findByRole('button', { name: /^Approve$/i }));

    await waitFor(() => {
      expect(approveSpy).toHaveBeenCalledWith(701);
    });
  });

  it('initiates online payment from Patient Portal and renders the payment return page', async () => {
    vi.spyOn(authApi, 'fetchCurrentUser').mockResolvedValue({
      id: 9,
      name: 'Ali Raza',
      email: 'ali.patient@example.com',
      roles: ['patient'],
      permissions: ['invoices.view'],
    });

    vi.spyOn(billingApi, 'fetchInvoices').mockResolvedValueOnce({
      items: [
        {
          id: 60,
          invoice_number: 'INV-2026-000060',
          patient_id: 2,
          status: 'issued',
          subtotal: 1500,
          total_amount: 1500,
          balance_due: 1500,
        },
      ],
      meta: { page: 1, per_page: 50, total: 1, last_page: 1 },
    });

    vi.spyOn(billingApi, 'initiateOnlinePayment').mockResolvedValueOnce({
      reference: 'ONL-TXN-60',
      invoice_id: 60,
      status: 'succeeded',
    });

    vi.spyOn(billingApi, 'verifyOnlinePaymentReturn').mockResolvedValueOnce({
      reference: 'ONL-TXN-60',
      invoice_id: 60,
      status: 'succeeded',
    });

    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });

    render(
      <QueryClientProvider client={client}>
        <ToastProvider>
          <AuthProvider>
            <MemoryRouter initialEntries={['/portal/invoices']}>
              <Routes>
                <Route path="/portal/invoices" element={<PatientPortalInvoicesPage />} />
                <Route path="/portal/payments/return" element={<OnlinePaymentReturnPage />} />
              </Routes>
            </MemoryRouter>
          </AuthProvider>
        </ToastProvider>
      </QueryClientProvider>,
    );

    fireEvent.click(await screen.findByRole('button', { name: /Pay Online/i }));

    expect(await screen.findByText(/Online Payment Confirmed/i)).toBeInTheDocument();
    expect(screen.getByText(/Transaction Reference: ONL-TXN-60/i)).toBeInTheDocument();
  });
});