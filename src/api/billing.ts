
import axios from 'axios';
import { apiClient, NormalizedApiError, unwrapData, unwrapList } from '@/api/client';
import type { ApiList, ApiResponse, Id } from '@/types/api';

function isNotFoundError(err: unknown): boolean {
  if (err instanceof NormalizedApiError) {
    return err.status === 404;
  }
  return axios.isAxiosError(err) && err.response?.status === 404;
}

export type PriceItemCategory =
  | 'consultation'
  | 'laboratory'
  | 'radiology'
  | 'procedure'
  | 'pharmacy'
  | 'room'
  | 'other';

export interface PriceListItem {
  id: Id;
  code?: string | null;
  item_code?: string | null;
  name: string;
  category: PriceItemCategory | string;
  description?: string | null;
  unit_price: number | string;
  price?: number | string;
  tax_applicable?: boolean;
  is_active?: boolean;
  status?: 'active' | 'inactive' | string;
  created_at?: string;
  updated_at?: string;
}

export interface PriceListQueryParams {
  page?: number;
  per_page?: number;
  q?: string;
  category?: string;
  is_active?: string;
}

export interface PriceListUpsertPayload {
  code?: string | null;
  name: string;
  category: string;
  description?: string | null;
  unit_price: number;
  tax_applicable?: boolean;
  is_active: boolean;
}

export type InvoiceStatus =
  | 'draft'
  | 'issued'
  | 'partially_paid'
  | 'paid'
  | 'cancelled'
  | string;

export interface InvoiceLineItem {
  id?: Id;
  price_item_id?: Id | null;
  price_list_id?: Id | null;
  description: string;
  quantity: number;
  unit_price: number;
  tax_rate?: number;
  tax_amount?: number;
  line_total?: number;
  total?: number;
}

export interface InvoicePaymentSummary {
  id: Id;
  payment_number?: string;
  amount: number | string;
  payment_method?: string;
  method?: string;
  reference_number?: string | null;
  paid_at?: string;
  created_at?: string;
  status?: string;
}

export interface InvoiceRecord {
  id: Id;
  invoice_number?: string;
  patient_id: Id;
  patient?: {
    id: Id;
    patient_number?: string;
    name?: string;
    full_name?: string;
    phone?: string;
  } | null;
  appointment_id?: Id | null;
  admission_id?: Id | null;
  status: InvoiceStatus;
  invoice_date?: string;
  issued_at?: string | null;
  due_date?: string | null;
  subtotal: number | string;
  discount_amount?: number | string;
  discount_percent?: number | string;
  tax_amount?: number | string;
  total_amount?: number | string;
  total?: number | string;
  paid_amount?: number | string;
  balance_due?: number | string;
  notes?: string | null;
  cancellation_reason?: string | null;
  items?: InvoiceLineItem[];
  payments?: InvoicePaymentSummary[];
  created_at?: string;
  updated_at?: string;
}

export interface InvoicesQueryParams {
  page?: number;
  per_page?: number;
  q?: string;
  status?: string;
  patient_id?: string | number;
  date_from?: string;
  date_to?: string;
}

export interface InvoiceUpsertPayload {
  patient_id: number;
  due_date?: string | null;
  discount_amount?: number;
  tax_amount?: number;
  notes?: string | null;
  items: Array<{
    price_item_id?: number | null;
    description: string;
    quantity: number;
    unit_price: number;
    tax_rate?: number;
  }>;
}

export function getInvoiceNumber(inv: InvoiceRecord): string {
  return inv.invoice_number?.trim() || `INV-${String(inv.id).padStart(6, '0')}`;
}

export function getInvoiceTotal(inv: InvoiceRecord): number {
  const raw = inv.total_amount ?? inv.total ?? inv.subtotal ?? 0;
  const num = Number(raw);
  return Number.isFinite(num) ? num : 0;
}

export function getInvoicePaid(inv: InvoiceRecord): number {
  const num = Number(inv.paid_amount ?? 0);
  return Number.isFinite(num) ? num : 0;
}

export function getInvoiceBalance(inv: InvoiceRecord): number {
  if (inv.balance_due !== undefined && inv.balance_due !== null) {
    const num = Number(inv.balance_due);
    if (Number.isFinite(num)) return Math.max(0, num);
  }
  return Math.max(0, getInvoiceTotal(inv) - getInvoicePaid(inv));
}

export function isInvoiceEditable(inv: InvoiceRecord): boolean {
  return (inv.status || 'draft').toLowerCase() === 'draft';
}

export async function fetchInvoices(params: InvoicesQueryParams) {
  return unwrapList<InvoiceRecord>(
    apiClient.get<ApiList<InvoiceRecord>>('/invoices', {
      params: {
        page: params.page ?? 1,
        per_page: params.per_page ?? 15,
        ...(params.q ? { q: params.q, search: params.q } : {}),
        ...(params.status ? { status: params.status } : {}),
        ...(params.patient_id ? { patient_id: params.patient_id } : {}),
        ...(params.date_from ? { date_from: params.date_from, from_date: params.date_from } : {}),
        ...(params.date_to ? { date_to: params.date_to, to_date: params.date_to } : {}),
      },
    }),
  );
}

export async function fetchInvoice(id: Id): Promise<InvoiceRecord> {
  return unwrapData<InvoiceRecord>(apiClient.get<ApiResponse<InvoiceRecord>>(`/invoices/${id}`));
}

export async function createInvoice(payload: InvoiceUpsertPayload): Promise<InvoiceRecord> {
  return unwrapData<InvoiceRecord>(
    apiClient.post<ApiResponse<InvoiceRecord>>('/invoices', payload),
  );
}

export async function updateInvoice(
  id: Id,
  payload: InvoiceUpsertPayload,
): Promise<InvoiceRecord> {
  return unwrapData<InvoiceRecord>(
    apiClient.patch<ApiResponse<InvoiceRecord>>(`/invoices/${id}`, payload),
  );
}

export async function issueInvoice(id: Id): Promise<InvoiceRecord> {
  try {
    return await unwrapData<InvoiceRecord>(
      apiClient.post<ApiResponse<InvoiceRecord>>(`/invoices/${id}/issue`),
    );
  } catch (err) {
    if (isNotFoundError(err)) {
      return unwrapData<InvoiceRecord>(
        apiClient.patch<ApiResponse<InvoiceRecord>>(`/invoices/${id}`, { status: 'issued' }),
      );
    }
    throw err;
  }
}

export async function cancelInvoice(id: Id, reason?: string): Promise<InvoiceRecord> {
  try {
    return await unwrapData<InvoiceRecord>(
      apiClient.post<ApiResponse<InvoiceRecord>>(`/invoices/${id}/cancel`, {
        reason: reason || null,
        cancellation_reason: reason || null,
      }),
    );
  } catch (err) {
    if (isNotFoundError(err)) {
      return unwrapData<InvoiceRecord>(
        apiClient.patch<ApiResponse<InvoiceRecord>>(`/invoices/${id}`, {
          status: 'cancelled',
          cancellation_reason: reason || null,
        }),
      );
    }
    throw err;
  }
}

export async function downloadInvoicePdf(id: Id, filename?: string): Promise<void> {
  const response = await apiClient.get(`/invoices/${id}/pdf`, {
    responseType: 'blob',
  });
  const blob = new Blob([response.data], { type: 'application/pdf' });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename ?? `invoice-${id}.pdf`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
}

export function getPriceItemCode(item: PriceListItem): string {
  return item.code?.trim() || item.item_code?.trim() || `SRV-${String(item.id).padStart(4, '0')}`;
}

export function getPriceItemAmount(item: PriceListItem): number {
  const raw = item.unit_price ?? item.price ?? 0;
  const num = Number(raw);
  return Number.isFinite(num) ? num : 0;
}

export function isPriceItemActive(item: PriceListItem): boolean {
  if (typeof item.is_active === 'boolean') return item.is_active;
  if (typeof item.status === 'string') return item.status.toLowerCase() === 'active';
  return true;
}




export async function fetchPriceList(params: PriceListQueryParams) {
  return unwrapList<PriceListItem>(
    apiClient.get<ApiList<PriceListItem>>('/services', {
      params: {
        page: params.page ?? 1,
        per_page: params.per_page ?? 15,
        ...(params.q ? { q: params.q, search: params.q } : {}),
        ...(params.category ? { category: params.category } : {}),
        ...(params.is_active !== undefined && params.is_active !== ''
          ? { is_active: params.is_active }
          : {}),
      },
    }),
  );
}

export async function createPriceListItem(
  payload: PriceListUpsertPayload,
): Promise<PriceListItem> {
  return unwrapData<PriceListItem>(
    apiClient.post<ApiResponse<PriceListItem>>('/services', {
      ...payload,
      price: payload.unit_price,
      item_code: payload.code,
    }),
  );
}

export async function updatePriceListItem(
  id: Id,
  payload: Partial<PriceListUpsertPayload>,
): Promise<PriceListItem> {
  return unwrapData<PriceListItem>(
    apiClient.patch<ApiResponse<PriceListItem>>(`/services/${id}`, {
      ...payload,
      ...(payload.unit_price !== undefined ? { price: payload.unit_price } : {}),
      ...(payload.code !== undefined ? { item_code: payload.code } : {}),
    }),
  );
}

import type { BadgeTone } from '@/components/ui/Badge';

export const INVOICE_STATUS_TONES: Record<string, BadgeTone> = {
  draft: 'neutral',
  issued: 'amber',
  partially_paid: 'teal',
  paid: 'emerald',
  cancelled: 'rose',
};

export function formatInvoiceStatusLabel(status: string): string {
  return (status || 'draft')
    .split('_')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

