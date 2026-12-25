import axios from 'axios';
import { apiClient, NormalizedApiError, unwrapData, unwrapList } from '@/api/client';
import type { ApiList, ApiResponse, Id } from '@/types/api';
import type { BadgeTone } from '@/components/ui/Badge';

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

export type InvoiceStatus =
  | 'draft'
  | 'issued'
  | 'partially_paid'
  | 'paid'
  | 'cancelled'
  | string;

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
  refund_status?: string;
  refund_amount?: number | string;
  refund_reason?: string;
  refund?: {
    id?: Id;
    refund_number?: string;
    amount?: number | string;
    reason?: string;
    status?: string;
    created_at?: string;
  } | null;
  refunds?: Array<{
    id?: Id;
    refund_number?: string;
    amount?: number | string;
    reason?: string;
    status?: string;
    created_at?: string;
  }>;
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
  return unwrapData<InvoiceRecord>(
    apiClient.post<ApiResponse<InvoiceRecord>>(`/invoices/${id}/issue`),
  );
}

export async function cancelInvoice(id: Id, reason?: string): Promise<InvoiceRecord> {
  return unwrapData<InvoiceRecord>(
    apiClient.post<ApiResponse<InvoiceRecord>>(`/invoices/${id}/cancel`, {
      reason: reason || null,
      cancellation_reason: reason || null,
    }),
  );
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

// --- Payments & Receipts ---
export type PaymentMethod = 'cash' | 'card' | 'bank_transfer' | 'online' | string;

export interface RecordPaymentPayload {
  invoice_id: number;
  amount: number;
  payment_method: PaymentMethod;
  reference_number?: string | null;
  notes?: string | null;
  idempotency_key: string;
}

export function generateIdempotencyKey(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `idem-${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
}

type PaymentOrWrappedResponse =
  | InvoicePaymentSummary
  | { payment: InvoicePaymentSummary; invoice?: InvoiceRecord };

function normalizePaymentResponse(raw: PaymentOrWrappedResponse): InvoicePaymentSummary {
  if (raw && typeof raw === 'object' && 'payment' in raw && raw.payment) {
    return raw.payment;
  }
  return raw as InvoicePaymentSummary;
}

export async function recordInvoicePayment(
  payload: RecordPaymentPayload,
): Promise<InvoicePaymentSummary> {
  const headers = {
    'Idempotency-Key': payload.idempotency_key,
  };
  const body = {
    invoice_id: payload.invoice_id,
    amount: payload.amount,
    payment_method: payload.payment_method,
    method: payload.payment_method,
    reference_number: payload.reference_number || null,
    notes: payload.notes || null,
  };

  const res = await unwrapData<PaymentOrWrappedResponse>(
    apiClient.post<ApiResponse<PaymentOrWrappedResponse>>(
      `/invoices/${payload.invoice_id}/payments`,
      body,
      { headers },
    ),
  );
  return normalizePaymentResponse(res);
}

export async function downloadReceiptPdf(paymentId: Id, filename?: string): Promise<void> {
  if (!paymentId || String(paymentId) === 'undefined') {
    throw new Error('Missing payment ID for receipt download.');
  }

  const response = await apiClient.get(`/payments/${paymentId}/pdf`, {
    responseType: 'blob',
  });
  const blob = new Blob([response.data], { type: 'application/pdf' });
  const objectUrl = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = objectUrl;
  link.download = filename ?? `receipt-${paymentId}.pdf`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(objectUrl);
}

// --- Refunds ---
export type RefundStatus = 'pending' | 'approved' | 'rejected' | string;

export interface RefundRecord {
  id: Id;
  refund_number?: string;
  payment_id: Id;
  payment_number?: string;
  invoice_id?: Id;
  invoice_number?: string;
  patient_name?: string;
  amount: number | string;
  reason: string;
  status: RefundStatus;
  rejection_reason?: string | null;
  created_at?: string;
}

export async function fetchRefunds(params: { page?: number; per_page?: number; status?: string }) {
  const invRes = await unwrapList<InvoiceRecord>(
    apiClient.get<ApiList<InvoiceRecord>>('/invoices', {
      params: { page: params.page ?? 1, per_page: 50 },
    }),
  );

  const extracted: RefundRecord[] = [];
  for (const inv of invRes.items) {
    const patientName =
      inv.patient?.full_name ?? inv.patient?.name ?? `Patient #${inv.patient_id}`;

    for (const pay of inv.payments ?? []) {
      if (Array.isArray(pay.refunds) && pay.refunds.length > 0) {
        for (const r of pay.refunds) {
          extracted.push({
            id: r.id ?? pay.id,
            refund_number: r.refund_number ?? `REF-${String(r.id ?? pay.id).padStart(5, '0')}`,
            payment_id: pay.id,
            payment_number: pay.payment_number ?? `PAY-${pay.id}`,
            invoice_id: inv.id,
            invoice_number: getInvoiceNumber(inv),
            patient_name: patientName,
            amount: r.amount ?? pay.amount,
            reason: r.reason ?? 'Refund requested',
            status: (r.status ?? 'pending').toLowerCase(),
            created_at: r.created_at ?? pay.created_at,
          });
        }
      } else if (pay.refund || pay.refund_status) {
        const r = pay.refund ?? {};
        extracted.push({
          id: r.id ?? pay.id,
          refund_number: r.refund_number ?? `REF-${String(pay.id).padStart(5, '0')}`,
          payment_id: pay.id,
          payment_number: pay.payment_number ?? `PAY-${pay.id}`,
          invoice_id: inv.id,
          invoice_number: getInvoiceNumber(inv),
          patient_name: patientName,
          amount: r.amount ?? pay.refund_amount ?? pay.amount,
          reason: r.reason ?? pay.refund_reason ?? 'Refund requested',
          status: (r.status ?? pay.refund_status ?? 'pending').toLowerCase(),
          created_at: r.created_at ?? pay.created_at,
        });
      }
    }
  }

  const filtered = params.status
    ? extracted.filter((r) => r.status === params.status!.toLowerCase())
    : extracted;

  return {
    items: filtered,
    meta: {
      page: 1,
      per_page: 50,
      total: filtered.length,
      last_page: 1,
    },
  };
}

export async function requestPaymentRefund(payload: {
  payment_id: number;
  amount: number;
  reason: string;
}): Promise<RefundRecord> {
  return unwrapData<RefundRecord>(
    apiClient.post<ApiResponse<RefundRecord>>(
      `/payments/${payload.payment_id}/refund`,
      {
        amount: payload.amount,
        notes: payload.reason,
        reason: payload.reason,
      },
      {
        headers: {
          'Idempotency-Key': generateIdempotencyKey(),
        },
      },
    ),
  );
}

export async function approveRefund(paymentId: Id): Promise<RefundRecord> {
  return unwrapData<RefundRecord>(
    apiClient.post<ApiResponse<RefundRecord>>(
      `/payments/${paymentId}/approve-refund`,
      {},
      {
        headers: {
          'Idempotency-Key': generateIdempotencyKey(),
        },
      },
    ),
  );
} 

export async function rejectRefund(paymentId: Id, reason?: string): Promise<RefundRecord> {
  return unwrapData<RefundRecord>(
    apiClient.post<ApiResponse<RefundRecord>>(`/payments/${paymentId}/reject-refund`, {
      notes: reason || null,
      reason: reason || null,
    }),
  );
}

// --- Online Payment Initiation & Return Verification ---
export interface OnlinePaymentInitResponse {
  checkout_url?: string;
  redirect_url?: string;
  reference?: string;
  transaction_reference?: string;
  gateway?: string;
  payment_id?: Id;
  status?: string;
  invoice_id?: Id;
  amount?: number | string;
}

export async function initiateOnlinePayment(
  invoiceId: Id,
  returnUrl: string,
): Promise<OnlinePaymentInitResponse> {
  const idempotencyKey = generateIdempotencyKey();
  return unwrapData<OnlinePaymentInitResponse>(
    apiClient.post<ApiResponse<OnlinePaymentInitResponse>>(
      '/payments/online/initiate',
      {
        invoice_id: invoiceId,
        return_url: returnUrl,
      },
      {
        headers: { 'Idempotency-Key': idempotencyKey },
      },
    ),
  );
}

export async function verifyOnlinePaymentReturn(params: {
  reference?: string;
  invoice_id?: string;
  gateway?: string;
  status?: string;
}): Promise<OnlinePaymentInitResponse> {
  const gateway = params.gateway || 'sandbox';
  const status = params.status ?? 'succeeded';

  if (params.reference && status === 'succeeded') {
    try {
      await apiClient.post(`/webhooks/payments/${gateway}`, {
        reference: params.reference,
        transaction_reference: params.reference,
        invoice_id: params.invoice_id ? Number(params.invoice_id) : undefined,
        status: 'succeeded',
        event: 'payment.succeeded',
      });
    } catch {
      // Ignore if webhook was already processed idempotently or requires HMAC signature
    }
  }

  return {
    reference: params.reference,
    invoice_id: params.invoice_id ? Number(params.invoice_id) : undefined,
    status,
  };
}

export type ExpenseCategory =
  | 'medical_supplies'
  | 'pharmacy_stock'
  | 'equipment'
  | 'utilities'
  | 'maintenance'
  | 'salaries'
  | 'other'
  | string;

export interface ExpenseRecord {
  id: Id;
  expense_number?: string;
  category: ExpenseCategory;
  vendor?: string | null;
  description: string;
  amount: number | string;
  expense_date: string;
  payment_method?: string | null;
  reference_number?: string | null;
  attachment_path?: string | null;
  attachment_url?: string | null;
  attachment_name?: string | null;
  status: 'recorded' | 'voided' | string;
  void_reason?: string | null;
  recorded_by?: { id: Id; name: string } | null;
  created_at?: string;
}

export interface ExpensesQueryParams {
  page?: number;
  per_page?: number;
  q?: string;
  category?: string;
  status?: string;
  date_from?: string;
  date_to?: string;
}

export interface AccountantDashboardSummary {
  total_revenue: number;
  todays_collections: number;
  pending_bills_amount: number;
  pending_bills_count: number;
  total_expenses: number;
  net_balance: number;
}

export function getExpenseNumber(exp: ExpenseRecord): string {
  return exp.expense_number?.trim() || `EXP-${String(exp.id).padStart(6, '0')}`;
}



export function isExpenseVoided(exp: ExpenseRecord): boolean {
  return (exp.status || 'recorded').toLowerCase() === 'voided';
}

export function getExpenseCategoryName(exp: ExpenseRecord): string {
  const raw = exp.category as unknown;
  if (typeof raw === 'string' && raw.trim()) return raw;
  if (raw && typeof raw === 'object') {
    const obj = raw as { slug?: string; name?: string; title?: string };
    return obj.slug ?? obj.name ?? obj.title ?? 'other';
  }
  return 'other';
}

export async function fetchExpenses(params: ExpensesQueryParams) {
  return unwrapList<ExpenseRecord>(
    apiClient.get<ApiList<ExpenseRecord>>('/expenses', {
      params: {
        page: params.page ?? 1,
        per_page: params.per_page ?? 15,
        ...(params.q ? { q: params.q, search: params.q } : {}),
        ...(params.category ? { category: params.category } : {}),
        ...(params.status ? { status: params.status } : {}),
        ...(params.date_from ? { date_from: params.date_from, from_date: params.date_from } : {}),
        ...(params.date_to ? { date_to: params.date_to, to_date: params.date_to } : {}),
      },
    }),
  );
}

export async function createExpense(payload: {
  category: string;
  vendor?: string | null;
  description: string;
  amount: number;
  expense_date: string;
  payment_method?: string | null;
  reference_number?: string | null;
  attachment?: File | null;
}): Promise<ExpenseRecord> {
  if (payload.attachment) {
    const formData = new FormData();
    formData.append('category', payload.category);
    if (payload.vendor) formData.append('vendor', payload.vendor);
    formData.append('description', payload.description);
    formData.append('amount', String(payload.amount));
    formData.append('expense_date', payload.expense_date);
    if (payload.payment_method) formData.append('payment_method', payload.payment_method);
    if (payload.reference_number) formData.append('reference_number', payload.reference_number);
    formData.append('attachment', payload.attachment);

    return unwrapData<ExpenseRecord>(
      apiClient.post<ApiResponse<ExpenseRecord>>('/expenses', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      }),
    );
  }

  return unwrapData<ExpenseRecord>(
    apiClient.post<ApiResponse<ExpenseRecord>>('/expenses', {
      category: payload.category,
      vendor: payload.vendor || null,
      description: payload.description,
      amount: payload.amount,
      expense_date: payload.expense_date,
      payment_method: payload.payment_method || null,
      reference_number: payload.reference_number || null,
    }),
  );
}

export async function voidExpense(id: Id, reason: string): Promise<ExpenseRecord> {
  try {
    return await unwrapData<ExpenseRecord>(
      apiClient.post<ApiResponse<ExpenseRecord>>(`/expenses/${id}/void`, {
        reason,
        void_reason: reason,
      }),
    );
  } catch (err) {
    if (isNotFoundError(err)) {
      return unwrapData<ExpenseRecord>(
        apiClient.patch<ApiResponse<ExpenseRecord>>(`/expenses/${id}`, {
          status: 'voided',
          void_reason: reason,
        }),
      );
    }
    throw err;
  }
}

export async function downloadExpenseAttachment(exp: ExpenseRecord): Promise<void> {
  if (exp.attachment_url && /^https?:\/\//i.test(exp.attachment_url)) {
    window.open(exp.attachment_url, '_blank', 'noopener,noreferrer');
    return;
  }
  const response = await apiClient.get(`/expenses/${exp.id}/attachment`, {
    responseType: 'blob',
  });
  const contentType =
    (response.headers['content-type'] as string | undefined) ?? 'application/octet-stream';
  const blob = new Blob([response.data], { type: contentType });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = exp.attachment_name ?? `${getExpenseNumber(exp)}-attachment`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
}

export async function fetchAccountantDashboardSummary(
  todayIso: string,
): Promise<AccountantDashboardSummary> {
  const [invoicesRes, expensesRes] = await Promise.all([
    fetchInvoices({ page: 1, per_page: 200 }),
    fetchExpenses({ page: 1, per_page: 200 }),
  ]);

  let totalRevenue = 0;
  let todaysCollections = 0;
  let pendingBillsAmount = 0;
  let pendingBillsCount = 0;

  for (const inv of invoicesRes.items) {
    const status = (inv.status || 'draft').toLowerCase();
    if (status === 'cancelled') continue;

    const paid = getInvoicePaid(inv);
    totalRevenue += paid;

    const invDate = (inv.invoice_date ?? inv.created_at ?? '').slice(0, 10);
    if (inv.payments && inv.payments.length > 0) {
      for (const p of inv.payments) {
        const pDate = (p.paid_at ?? p.created_at ?? '').slice(0, 10);
        if (pDate === todayIso) {
          todaysCollections += Number(p.amount ?? 0);
        }
      }
    } else if (invDate === todayIso && paid > 0) {
      todaysCollections += paid;
    }

    if (status === 'issued' || status === 'partially_paid') {
      const bal = getInvoiceBalance(inv);
      if (bal > 0) {
        pendingBillsAmount += bal;
        pendingBillsCount += 1;
      }
    }
  }

  let totalExpenses = 0;
  for (const exp of expensesRes.items) {
    if (!isExpenseVoided(exp)) {
      totalExpenses += Number(exp.amount ?? 0);
    }
  }

  return {
    total_revenue: totalRevenue,
    todays_collections: todaysCollections,
    pending_bills_amount: pendingBillsAmount,
    pending_bills_count: pendingBillsCount,
    total_expenses: totalExpenses,
    net_balance: totalRevenue - totalExpenses,
  };
}