export type Id = number;
export type Money = string; // Always 2-decimal string, e.g. "1500.00"

export interface PaginationMeta {
  page: number;
  per_page: number;
  total: number;
  last_page: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface ApiList<T> {
  success: boolean;
  data: T[];
  meta: PaginationMeta;
}

export interface ApiErrorPayload {
  code: string;
  message: string;
  fields?: Record<string, string[]>;
  request_id?: string;
}

export interface ApiErrorResponse {
  success?: false;
  error: ApiErrorPayload;
}

export type Role = 'admin' | 'receptionist' | 'doctor' | 'accountant' | 'patient';

export interface AuthUser {
  id: Id;
  name: string;
  email: string;
  roles: Role[];
  permissions: string[];
}

export type AppointmentStatus =
  | 'pending_payment'
  | 'scheduled'
  | 'checked_in'
  | 'in_consultation'
  | 'completed'
  | 'cancelled'
  | 'no_show'
  | 'expired';

export type ConsultationStatus = 'in_progress' | 'completed';
export type InvoiceStatus = 'draft' | 'issued' | 'partially_paid' | 'paid' | 'cancelled';
export type AdmissionStatus = 'requested' | 'admitted' | 'discharged' | 'cancelled';
export type PaymentMethod = 'cash' | 'card' | 'bank_transfer' | 'cheque' | 'online';
export type BedStatus = 'available' | 'occupied' | 'maintenance';