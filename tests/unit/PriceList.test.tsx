import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { ToastProvider } from '@/app/toast/ToastContext';
import { AuthProvider } from '@/features/auth/context/AuthContext';
import { PriceListPage } from '@/features/billing/pages/PriceListPage';
import * as authApi from '@/api/auth';
import * as billingApi from '@/api/billing';
import * as settingsApi from '@/api/settings';

const MOCK_ITEMS: billingApi.PriceListItem[] = [
  {
    id: 1,
    code: 'CONS-GEN',
    name: 'General OPD Consultation',
    category: 'consultation',
    unit_price: 1500,
    is_active: true,
  },
  {
    id: 2,
    code: 'LAB-CBC',
    name: 'Complete Blood Count (CBC)',
    category: 'laboratory',
    unit_price: 900,
    is_active: false,
  },
];

describe('Price List UI (P4-T8)', () => {
  it('renders price list table with category & status and allows Accountant to create and edit items', async () => {
    vi.spyOn(authApi, 'fetchCurrentUser').mockResolvedValueOnce({
      id: 4,
      name: 'Bilal Accountant',
      email: 'bilal@hms.test',
      roles: ['accountant'],
      permissions: ['invoices.view', 'invoices.create', 'payments.create'],
    });

    const settingsSpy = vi.spyOn(settingsApi, 'fetchSettings');

    vi.spyOn(billingApi, 'fetchPriceList').mockResolvedValue({
      items: MOCK_ITEMS,
      meta: { page: 1, per_page: 15, total: 2, last_page: 1 },
    });

    const createSpy = vi.spyOn(billingApi, 'createPriceListItem').mockResolvedValueOnce({
      id: 3,
      code: 'RAD-XRAY',
      name: 'Chest X-Ray PA View',
      category: 'radiology',
      unit_price: 1800,
      is_active: true,
    });

    const updateSpy = vi.spyOn(billingApi, 'updatePriceListItem').mockResolvedValueOnce({
      id: 1,
      code: 'CONS-GEN',
      name: 'General OPD Consultation',
      category: 'consultation',
      unit_price: 1750,
      is_active: true,
    });

    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });

    render(
      <QueryClientProvider client={client}>
        <ToastProvider>
          <AuthProvider>
            <MemoryRouter initialEntries={['/finance/price-list']}>
              <Routes>
                <Route path="/finance/price-list" element={<PriceListPage />} />
              </Routes>
            </MemoryRouter>
          </AuthProvider>
        </ToastProvider>
      </QueryClientProvider>,
    );

    // Table renders code, name, category badge, price, and active/inactive status
    expect(await screen.findByText('General OPD Consultation')).toBeInTheDocument();
    expect(screen.getByText('Complete Blood Count (CBC)')).toBeInTheDocument();
    expect(screen.getByText('CONS-GEN')).toBeInTheDocument();
    expect(screen.getByText('LAB-CBC')).toBeInTheDocument();
    expect(screen.getByText('Active')).toBeInTheDocument();
    expect(screen.getByText('Inactive')).toBeInTheDocument();
    // Accountant without settings.view must not trigger GET /settings (avoids 403)
    expect(settingsSpy).not.toHaveBeenCalled();

    // Create a new price list item via dialog
    fireEvent.click(screen.getByRole('button', { name: /New Price Item/i }));
    fireEvent.change(await screen.findByLabelText(/Service Code/i), {
      target: { value: 'RAD-XRAY' },
    });
    fireEvent.change(screen.getByLabelText(/^Category/i), { target: { value: 'radiology' } });
    fireEvent.change(screen.getByLabelText(/Service \/ Charge Name/i), {
      target: { value: 'Chest X-Ray PA View' },
    });
    fireEvent.change(screen.getByLabelText(/Unit Price/i), { target: { value: '1800' } });
    fireEvent.click(screen.getByRole('button', { name: /Create Item/i }));

    await waitFor(() => {
      expect(createSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          code: 'RAD-XRAY',
          name: 'Chest X-Ray PA View',
          category: 'radiology',
          unit_price: 1800,
          is_active: true,
        }),
      );
    });

    // Edit existing item via dialog
    const editButtons = screen.getAllByRole('button', { name: /^Edit$/i });
    fireEvent.click(editButtons[0]);

    const priceInput = await screen.findByLabelText(/Unit Price/i);
    fireEvent.change(priceInput, { target: { value: '1750' } });
    fireEvent.click(screen.getByRole('button', { name: /Save Changes/i }));

    await waitFor(() => {
      expect(updateSpy).toHaveBeenCalledWith(
        1,
        expect.objectContaining({
          name: 'General OPD Consultation',
          unit_price: 1750,
        }),
      );
    });
  });

  it('filters price list by search query', async () => {
    vi.spyOn(authApi, 'fetchCurrentUser').mockResolvedValueOnce({
      id: 1,
      name: 'System Admin',
      email: 'admin@hms.test',
      roles: ['admin'],
      permissions: ['settings.view'],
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

    vi.spyOn(billingApi, 'fetchPriceList').mockResolvedValue({
      items: MOCK_ITEMS,
      meta: { page: 1, per_page: 15, total: 2, last_page: 1 },
    });

    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });

    render(
      <QueryClientProvider client={client}>
        <ToastProvider>
          <AuthProvider>
            <MemoryRouter initialEntries={['/admin/billing/price-list']}>
              <Routes>
                <Route path="/admin/billing/price-list" element={<PriceListPage />} />
              </Routes>
            </MemoryRouter>
          </AuthProvider>
        </ToastProvider>
      </QueryClientProvider>,
    );

    expect(await screen.findByText('General OPD Consultation')).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Search price list/i), {
      target: { value: 'CBC' },
    });

    await waitFor(() => {
      expect(screen.getByText('Complete Blood Count (CBC)')).toBeInTheDocument();
      expect(screen.queryByText('General OPD Consultation')).not.toBeInTheDocument();
    });
  });
});