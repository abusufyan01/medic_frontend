import { apiClient, unwrapData } from '@/api/client';
import type { ApiResponse } from '@/types/api';

export interface HospitalSettings {
  hospital_name: string;
  currency: string;
  timezone: string;
  tax_rate: string | number;
  slot_hold_minutes: number;
  cancellation_cutoff_hours: number;
  refund_partial_cutoff_hours?: number;
  discount_approval_limit_percent: string | number;
  refund_approval_limit_amount: string | number;
  require_clearance_before_discharge: boolean;
}

export async function fetchSettings(): Promise<HospitalSettings> {
  return unwrapData<HospitalSettings>(apiClient.get<ApiResponse<HospitalSettings>>('/settings'));
}

export async function updateSettings(payload: HospitalSettings): Promise<HospitalSettings> {
  return unwrapData<HospitalSettings>(
    apiClient.put<ApiResponse<HospitalSettings>>('/settings', payload),
  );
}