import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ToastProvider } from '@/app/toast/ToastContext';
import { AuthProvider } from '@/features/auth/context/AuthContext';
import { ExpensesListPage } from '@/features/billing/pages/ExpensesListPage';
import { AccountantDashboardPage } from '@/features/billing/pages/AccountantDashboardPage';
import * as authApi from '@/api/auth';
import * as billingApi from '@/api/billing';

afterEach(() => {
  vi.restoreAllMocks();
});

describe('Expenses UI & Accountant Dashboard (P4-T11)', () => {
  it('reconciles dashboard KPI figures with underlying invoices, collections, pending bills, and expenses and links to filtered lists', async () => {
    const todayIso = new Date().toISOString().slice(0, 10);

    vi.spyOn(authApi, 'fetchCurrentUser').mockResolvedValueOnce({
      id: 4,
      name: 'Bilal Accountant',
      email: 'bilal@hms.test',
      roles: ['accountant'],
      permissions: ['invoices.view', 'expenses.view'],
    });

    vi.spyOn(billingApi, 'fetchAccountantDashboardSummary').mockResolvedValueOnce({
      total_revenue: 3000,
      todays_collections: 3000,
      pending_bills_amount: 1500,
      pending_bills_count: 1,
      total_expenses: 800,
      net_balance: 2200,
    });

    vi.spyOn(billingApi, 'fetchInvoices').mockResolvedValueOnce({
      items: [
        {
          id: 2,
          invoice_number: 'INV-2026-000002',
          patient_id: 2,
          status: 'issued',
          invoice_date: '2026-12-20',
          subtotal: 1500,
          total_amount: 1500,
          paid_amount: 0,
          balance_due: 1500,
        },
      ],
      meta: { page: 1, per_page: 5, total: 1, last_page: 1 },
    });

    vi.spyOn(billingApi, 'fetchExpenses').mockResolvedValueOnce({
      items: [
        {
          id: 10,
          expense_number: 'EXP-2026-000010',
          category: 'utilities',
          description: 'Electricity Bill',
          amount: 800,
          expense_date: todayIso,
          status: 'recorded',
        },
      ],
      meta: { page: 1, per_page: 5, total: 1, last_page: 1 },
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

    const revenueMatches = await screen.findAllByText(/PKR 3,000/i);
    expect(revenueMatches.length).toBeGreaterThanOrEqual(2);
    expect(screen.getAllByText(/PKR 1,500/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText(/PKR 800/i).length).toBeGreaterThanOrEqual(1);

    // Verify KPI cards link to filtered invoice & expense lists
    const pendingCard = screen.getByRole('link', { name: /Pending Bills/i });
    expect(pendingCard).toHaveAttribute('href', '/finance/invoices?status=open');

    const expensesCard = screen.getByRole('link', { name: /^Expenses/i });
    expect(expensesCard).toHaveAttribute('href', '/finance/expenses?status=recorded');
  });

  it('creates an expense with attachment and voids an existing expense', async () => {
    vi.spyOn(authApi, 'fetchCurrentUser').mockResolvedValueOnce({
      id: 4,
      name: 'Bilal Accountant',
      email: 'bilal@hms.test',
      roles: ['accountant'],
      permissions: ['expenses.view', 'expenses.create'],
    });

    vi.spyOn(billingApi, 'fetchExpenses').mockResolvedValue({
      items: [
        {
          id: 20,
          expense_number: 'EXP-2026-000020',
          category: 'medical_supplies',
          description: 'Surgical Gauze Pack',
          amount: 1200,
          expense_date: '2026-12-23',
          status: 'recorded',
        },
      ],
      meta: { page: 1, per_page: 15, total: 1, last_page: 1 },
    });

    const createSpy = vi.spyOn(billingApi, 'createExpense').mockResolvedValueOnce({
      id: 21,
      expense_number: 'EXP-2026-000021',
      category: 'utilities',
      description: 'Fiber Internet Bill',
      amount: 4500,
      expense_date: '2026-12-25',
      status: 'recorded',
    });

    const voidSpy = vi.spyOn(billingApi, 'voidExpense').mockResolvedValueOnce({
      id: 20,
      expense_number: 'EXP-2026-000020',
      category: 'medical_supplies',
      description: 'Surgical Gauze Pack',
      amount: 1200,
      expense_date: '2026-12-23',
      status: 'voided',
    });

    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });

    render(
      <QueryClientProvider client={client}>
        <ToastProvider>
          <AuthProvider>
            <MemoryRouter initialEntries={['/finance/expenses']}>
              <Routes>
                <Route path="/finance/expenses" element={<ExpensesListPage />} />
              </Routes>
            </MemoryRouter>
          </AuthProvider>
        </ToastProvider>
      </QueryClientProvider>,
    );

    fireEvent.click(await screen.findByRole('button', { name: /Record Expense/i }));
    fireEvent.change(await screen.findByLabelText(/^Expense Category/i), {
      target: { value: 'utilities' },
    });
    fireEvent.change(screen.getByLabelText(/^Amount/i), { target: { value: '4500' } });
    fireEvent.change(screen.getByLabelText(/^Description/i), {
      target: { value: 'Fiber Internet Bill' },
    });

    const receiptFile = new File(['%PDF-1.4'], 'isp-receipt.pdf', { type: 'application/pdf' });
    fireEvent.change(screen.getByLabelText(/Receipt \/ Supporting Bill Attachment/i), {
      target: { files: [receiptFile] },
    });

    fireEvent.click(screen.getByRole('button', { name: /Save Expense/i }));

    await waitFor(() => {
      expect(createSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          category: 'utilities',
          amount: 4500,
          description: 'Fiber Internet Bill',
          attachment: receiptFile,
        }),
        expect.anything(),
      );
    });

    fireEvent.click(screen.getByRole('button', { name: /^Void$/i }));
    fireEvent.change(await screen.findByLabelText(/Void Reason/i), {
      target: { value: 'Duplicate entry' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Confirm Void/i }));

    await waitFor(() => {
      expect(voidSpy).toHaveBeenCalledWith(20, 'Duplicate entry');
    });
  });
});