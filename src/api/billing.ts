
import { apiClient, unwrapData, unwrapList } from '@/api/client';
import type { ApiList, ApiResponse, Id } from '@/types/api';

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