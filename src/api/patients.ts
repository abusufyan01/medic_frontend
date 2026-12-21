import axios from 'axios';
import { apiClient, NormalizedApiError, unwrapData, unwrapList } from '@/api/client';
import type { ApiList, ApiResponse, Id } from '@/types/api';

export type Gender = 'male' | 'female' | 'other';
export type BloodGroup = 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-';

export interface PatientRecord {
  id: Id;
  patient_number: string;
  user_id?: Id | null;
  name: string;
  first_name?: string;
  last_name?: string;
  date_of_birth: string;
  gender: Gender;
  blood_group?: BloodGroup | null;
  phone: string;
  email?: string | null;
  national_id?: string | null;
  address?: string | null;
  city?: string | null;
  guardian_name?: string | null;
  guardian_phone?: string | null;
  emergency_contact_name?: string | null;
  emergency_contact_phone?: string | null;
  emergency_contact_relation?: string | null;
  allergies?: string | null;
  chronic_conditions?: string | null;
  notes?: string | null;
  is_active?: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface PatientsQueryParams {
  page?: number;
  per_page?: number;
  q?: string;
  gender?: string;
  blood_group?: string;
  has_portal?: string;
}

export interface PatientUpsertPayload {
  name: string;
  date_of_birth: string;
  gender: Gender;
  blood_group?: BloodGroup | '' | null;
  phone: string;
  email?: string | null;
  national_id?: string | null;
  address?: string | null;
  city?: string | null;
  guardian_name?: string | null;
  guardian_phone?: string | null;
  emergency_contact_name?: string | null;
  emergency_contact_phone?: string | null;
  emergency_contact_relation?: string | null;
  allergies?: string | null;
  chronic_conditions?: string | null;
  notes?: string | null;
  force_create?: boolean;
}

export interface DuplicateCheckResult {
  has_duplicates: boolean;
  duplicates: PatientRecord[];
}

export function getPatientDisplayName(
  p: Pick<PatientRecord, 'name' | 'first_name' | 'last_name'>,
): string {
  return p.name?.trim() || `${p.first_name ?? ''} ${p.last_name ?? ''}`.trim();
}

export async function fetchPatients(params: PatientsQueryParams) {
  return unwrapList<PatientRecord>(
    apiClient.get<ApiList<PatientRecord>>('/patients', {
      params: {
        page: params.page ?? 1,
        per_page: params.per_page ?? 15,
        ...(params.q ? { q: params.q } : {}),
        ...(params.gender ? { gender: params.gender, 'filter[gender]': params.gender } : {}),
        ...(params.blood_group
          ? { blood_group: params.blood_group, 'filter[blood_group]': params.blood_group }
          : {}),
        ...(params.has_portal !== undefined && params.has_portal !== ''
          ? { has_portal: params.has_portal, 'filter[has_portal]': params.has_portal }
          : {}),
      },
    }),
  );
}

export async function fetchPatient(id: Id): Promise<PatientRecord> {
  return unwrapData<PatientRecord>(apiClient.get<ApiResponse<PatientRecord>>(`/patients/${id}`));
}

export async function checkDuplicatePatients(
  params: Pick<PatientUpsertPayload, 'name' | 'date_of_birth' | 'phone' | 'national_id'>,
): Promise<DuplicateCheckResult> {
  const queries = [params.phone, params.national_id, params.name].filter(
    (v): v is string => Boolean(v && v.trim().length >= 3),
  );

  const seen = new Map<Id, PatientRecord>();
  const normalizedTargetName = params.name.trim().toLowerCase();
  const normalizedTargetPhone = params.phone.replace(/\s+/g, '');

  for (const q of queries) {
    const res = await fetchPatients({ q, per_page: 10 });
    for (const candidate of res.items) {
      const samePhone = candidate.phone.replace(/\s+/g, '') === normalizedTargetPhone;
      const sameNationalId =
        Boolean(params.national_id) && candidate.national_id === params.national_id;
      const sameNameAndDob =
        getPatientDisplayName(candidate).toLowerCase() === normalizedTargetName &&
        candidate.date_of_birth?.slice(0, 10) === params.date_of_birth;

      if (samePhone || sameNationalId || sameNameAndDob) {
        seen.set(candidate.id, candidate);
      }
    }
  }

  const duplicates = Array.from(seen.values());
  return {
    has_duplicates: duplicates.length > 0,
    duplicates,
  };
}

export async function createPatient(payload: PatientUpsertPayload): Promise<PatientRecord> {
  return unwrapData<PatientRecord>(apiClient.post<ApiResponse<PatientRecord>>('/patients', payload));
}

export async function updatePatient(
  id: Id,
  payload: PatientUpsertPayload,
): Promise<PatientRecord> {
  return unwrapData<PatientRecord>(
    apiClient.patch<ApiResponse<PatientRecord>>(`/patients/${id}`, payload),
  );
}

export function extractDuplicateCandidatesFromError(err: unknown): PatientRecord[] {
  if (axios.isAxiosError(err)) {
    const meta = err.response?.data?.error?.meta as { duplicates?: PatientRecord[] } | undefined;
    if (Array.isArray(meta?.duplicates)) {
      return meta.duplicates;
    }
  }
  return [];
}

export interface PatientAppointmentItem {
  id: Id;
  appointment_number?: string;
  scheduled_at?: string;
  appointment_date?: string;
  start_time?: string;
  status: string;
  reason?: string | null;
  doctor?: { id: Id; name?: string; specialization?: string };
}

export interface PatientAdmissionItem {
  id: Id;
  admission_number?: string;
  admitted_at?: string;
  discharged_at?: string | null;
  status: string;
  diagnosis?: string | null;
  ward?: { id: Id; name: string };
  bed?: { id: Id; bed_number: string };
  doctor?: { id: Id; name?: string };
}

export interface PatientInvoiceItem {
  id: Id;
  invoice_number: string;
  status: string;
  total_amount: number | string;
  paid_amount?: number | string;
  balance_due?: number | string;
  created_at?: string;
}

export interface PatientPrescriptionItem {
  id: Id;
  prescription_number?: string;
  diagnosis?: string | null;
  notes?: string | null;
  created_at?: string;
  doctor?: { id: Id; name?: string };
}

export interface PatientMedicalHistoryItem {
  id: Id;
  record_type?: string;
  title?: string;
  diagnosis?: string | null;
  notes?: string | null;
  recorded_at?: string;
  created_at?: string;
  doctor?: { id: Id; name?: string };
}

export type PatientTabKey =
  | 'appointments'
  | 'admissions'
  | 'invoices'
  | 'prescriptions'
  | 'history';

const TAB_ENDPOINTS: Record<PatientTabKey, (id: Id) => string> = {
  appointments: (id) => `/patients/${id}/appointments`,
  admissions: (id) => `/patients/${id}/admissions`,
  invoices: (id) => `/patients/${id}/invoices`,
  prescriptions: (id) => `/patients/${id}/prescriptions`,
  history: (id) => `/patients/${id}/medical-records`,
};

function isHttpStatus(err: unknown, status: number): boolean {
  if (err instanceof NormalizedApiError) return err.status === status;
  if (axios.isAxiosError(err)) return err.response?.status === status;
  return false;
}

export async function fetchPatientTabItems<T>(patientId: Id, tab: PatientTabKey): Promise<T[]> {
  try {
    const res = await apiClient.get<ApiList<T> | ApiResponse<T[]>>(TAB_ENDPOINTS[tab](patientId), {
      params: { per_page: 25 },
    });
    const raw = res.data.data;
    return Array.isArray(raw) ? raw : [];
  } catch (err) {
    if (isHttpStatus(err, 404)) {
      const fallbackMap: Record<PatientTabKey, string> = {
        appointments: '/appointments',
        admissions: '/admissions',
        invoices: '/invoices',
        prescriptions: '/prescriptions',
        history: '/medical-records',
      };
      try {
        const fallback = await apiClient.get<ApiList<T> | ApiResponse<T[]>>(fallbackMap[tab], {
          params: { patient_id: patientId, 'filter[patient_id]': patientId, per_page: 25 },
        });
        const raw = fallback.data.data;
        return Array.isArray(raw) ? raw : [];
      } catch (fallbackErr) {
        if (isHttpStatus(fallbackErr, 404)) {
          return [];
        }
        throw fallbackErr;
      }
    }
    throw err;
  }
}

export function calculatePatientAge(dateOfBirth?: string | null): string {
  if (!dateOfBirth) return 'Unknown age';
  const dob = new Date(dateOfBirth);
  if (Number.isNaN(dob.getTime())) return 'Unknown age';

  const today = new Date();
  let years = today.getFullYear() - dob.getFullYear();
  const monthDiff = today.getMonth() - dob.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
    years--;
  }

  if (years < 1) {
    const months = Math.max(
      0,
      (today.getFullYear() - dob.getFullYear()) * 12 + (today.getMonth() - dob.getMonth()),
    );
    return `${months} mo`;
  }
  return `${years} yrs`;
}

export async function deactivatePatient(id: Id): Promise<void> {
  try {
    await apiClient.post(`/patients/${id}/deactivate`);
  } catch (err) {
    if (isHttpStatus(err, 404) || isHttpStatus(err, 405)) {
      try {
        await apiClient.patch(`/patients/${id}/deactivate`);
        return;
      } catch (patchErr) {
        if (isHttpStatus(patchErr, 404) || isHttpStatus(patchErr, 405)) {
          await apiClient.patch(`/patients/${id}`, { is_active: false });
          return;
        }
        throw patchErr;
      }
    }
    throw err;
  }
}

export interface PatientPortalContactPayload {
  phone: string;
  email?: string | null;
  address?: string | null;
  city?: string | null;
  emergency_contact_name?: string | null;
  emergency_contact_phone?: string | null;
  emergency_contact_relation?: string | null;
}

export async function fetchMyPatientProfile(): Promise<PatientRecord> {
  const patientId = await resolveCurrentPatientId();
  return fetchPatient(patientId);
}

export async function updateMyPatientProfile(
  payload: PatientPortalContactPayload,
): Promise<PatientRecord> {
  const patientId = await resolveCurrentPatientId();
  return unwrapData<PatientRecord>(
    apiClient.patch<ApiResponse<PatientRecord>>(`/patients/${patientId}`, payload),
  );
}

async function resolveCurrentPatientId(): Promise<Id> {
  // 1. Check /auth/me for patient_id or nested patient object
  const meRes = await apiClient.get<{
    data?: {
      id?: Id;
      patient_id?: Id | null;
      patient?: { id?: Id } | null;
    };
  }>('/auth/me');

  const me = meRes.data?.data;
  if (me?.patient_id) return me.patient_id;
  if (me?.patient?.id) return me.patient.id;

  // 2. Fallback: query /patients (scoped by backend policy to the logged-in patient)
  const list = await fetchPatients({ page: 1, per_page: 5 });
  const match = list.items.find((p) => p.user_id === me?.id) ?? list.items[0];
  if (match) return match.id;

  throw new Error('No patient profile is linked to this user account.');
}