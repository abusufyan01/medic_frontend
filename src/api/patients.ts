import axios from 'axios';
import { apiClient, unwrapData, unwrapList } from '@/api/client';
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