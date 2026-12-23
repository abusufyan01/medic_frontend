import axios from 'axios';
import { apiClient, unwrapData, unwrapList } from '@/api/client';
import type { ApiList, ApiResponse, Id } from '@/types/api';

export interface DoctorScheduleBlock {
  id?: Id;
  day_of_week: number | string;
  start_time: string;
  end_time: string;
  slot_duration_minutes?: number;
  is_active?: boolean;
}

export interface DoctorSlotItem {
  id?: Id;
  date?: string;
  slot_date?: string;
  start_time?: string;
  end_time?: string;
  starts_at?: string;
  ends_at?: string;
  is_available?: boolean;
  status?: string;
}

export interface NamedRelation {
  id: Id;
  code?: string;
  name: string;
}

export interface DoctorRecord {
  id: Id;
  user_id?: Id | null;
  doctor_number?: string;
  name?: string;
  full_name?: string;
  phone?: string | null;
  user?: {
    id: Id;
    name: string;
    email?: string;
    phone?: string | null;
  } | null;
  department_id?: Id | null;
  department?: NamedRelation | string | null;
  specialization_id?: Id | null;
  specialization?: NamedRelation | string | null;
  qualification?: string | null;
  qualifications?: string | null;
  license_number?: string | null;
  experience_years?: number | null;
  consultation_fee: number | string;
  slot_duration_minutes?: number;
  bio?: string | null;
  is_active?: boolean;
  schedules?: DoctorScheduleBlock[];
  next_available_slot?: DoctorSlotItem | string | null;
}

export interface DoctorsQueryParams {
  page?: number;
  per_page?: number;
  q?: string;
  specialization?: string;
  is_active?: string;
}

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function getDoctorDisplayName(doc: DoctorRecord): string {
  const raw =
    doc.full_name?.trim() || doc.name?.trim() || doc.user?.name?.trim() || `Doctor #${doc.id}`;
  return /^dr\.?\s/i.test(raw) ? raw : `Dr. ${raw}`;
}

export function getDoctorSpecializationName(doc: Pick<DoctorRecord, 'specialization'>): string {
  if (!doc.specialization) return '';
  return typeof doc.specialization === 'string'
    ? doc.specialization
    : doc.specialization.name ?? '';
}

export function getDoctorDepartmentName(doc: Pick<DoctorRecord, 'department'>): string {
  if (!doc.department) return '';
  return typeof doc.department === 'string'
    ? doc.department
    : doc.department.name ?? '';
}

export function formatScheduleDay(day: unknown): string {
  if (typeof day === 'number') {
    return DAY_NAMES[day] ?? `Day ${day}`;
  }
  if (typeof day !== 'string' || !day.trim()) {
    return 'Day';
  }
  const lower = day.trim().toLowerCase();
  const map: Record<string, string> = {
    sunday: 'Sun',
    sun: 'Sun',
    monday: 'Mon',
    mon: 'Mon',
    tuesday: 'Tue',
    tue: 'Tue',
    wednesday: 'Wed',
    wed: 'Wed',
    thursday: 'Thu',
    thu: 'Thu',
    friday: 'Fri',
    fri: 'Fri',
    saturday: 'Sat',
    sat: 'Sat',
  };
  return map[lower] ?? day.slice(0, 3);
}

export function formatNextSlotLabel(slot?: unknown): string | null {
  if (!slot) return null;
  if (typeof slot === 'string') return slot;
  if (typeof slot !== 'object') return String(slot);

  const s = slot as Record<string, unknown>;
  const datePart =
    typeof s.date === 'string'
      ? s.date
      : typeof s.slot_date === 'string'
        ? s.slot_date
        : typeof s.starts_at === 'string'
          ? s.starts_at.slice(0, 10)
          : '';

  const timePart =
    typeof s.start_time === 'string'
      ? s.start_time.slice(0, 5)
      : typeof s.starts_at === 'string' && s.starts_at.length >= 16
        ? s.starts_at.slice(11, 16)
        : '';

  const combined = [datePart, timePart].filter(Boolean).join(' at ');
  return combined || null;
}

export async function fetchDoctors(params: DoctorsQueryParams) {
  return unwrapList<DoctorRecord>(
    apiClient.get<ApiList<DoctorRecord>>('/doctors', {
      params: {
        page: params.page ?? 1,
        per_page: params.per_page ?? 12,
        ...(params.q ? { q: params.q, search: params.q } : {}),
        ...(params.specialization
          ? { specialization: params.specialization, 'filter[specialization]': params.specialization }
          : {}),
        ...(params.is_active ? { is_active: params.is_active } : {}),
      },
    }),
  );
}

export async function fetchDoctor(id: Id): Promise<DoctorRecord> {
  return unwrapData<DoctorRecord>(apiClient.get<ApiResponse<DoctorRecord>>(`/doctors/${id}`));
}

export async function fetchDoctorAvailableSlots(
  doctorId: Id,
  date?: string,
): Promise<DoctorSlotItem[]> {
  const targetDate = date ?? new Date().toISOString().slice(0, 10);
  try {
    const res = await apiClient.get<ApiList<DoctorSlotItem> | ApiResponse<DoctorSlotItem[]>>(
      `/doctors/${doctorId}/slots`,
      { params: { date: targetDate } },
    );
    const raw = res.data.data;
    return Array.isArray(raw) ? raw : [];
  } catch (err) {
    if (axios.isAxiosError(err) && err.response?.status === 404) {
      return [];
    }
    throw err;
  }
}

export interface DepartmentRecord {
  id: Id;
  name: string;
  code?: string | null;
  description?: string | null;
  is_active?: boolean;
  doctors_count?: number;
}

export interface SpecializationRecord {
  id: Id;
  name: string;
  department_id?: Id | null;
  department?: { id: Id; name: string } | null;
  description?: string | null;
  is_active?: boolean;
  doctors_count?: number;
}

export interface DoctorUpsertPayload {
  name: string;
  email: string;
  phone: string;
  password?: string;
  department_id?: Id | null;
  specialization_id?: Id | null;
  specialization?: string;
  license_number: string;
  qualification?: string | null;
  experience_years?: number | null;
  consultation_fee: number;
  slot_duration_minutes: number;
  bio?: string | null;
  is_active?: boolean;
}

export async function createDoctor(payload: DoctorUpsertPayload): Promise<DoctorRecord> {
  return unwrapData<DoctorRecord>(apiClient.post<ApiResponse<DoctorRecord>>('/doctors', payload));
}

export async function updateDoctor(
  id: Id,
  payload: Partial<DoctorUpsertPayload>,
): Promise<DoctorRecord> {
  return unwrapData<DoctorRecord>(
    apiClient.patch<ApiResponse<DoctorRecord>>(`/doctors/${id}`, payload),
  );
}

export async function deactivateDoctor(id: Id): Promise<void> {
  try {
    await apiClient.delete(`/doctors/${id}`);
  } catch (err) {
    if (axios.isAxiosError(err) && err.response?.status === 405) {
      await apiClient.patch(`/doctors/${id}`, { is_active: false });
      return;
    }
    throw err;
  }
}

// --- Departments Master Data ---
export async function fetchDepartments(): Promise<DepartmentRecord[]> {
  try {
    const res = await apiClient.get<ApiList<DepartmentRecord> | ApiResponse<DepartmentRecord[]>>(
      '/departments',
      { params: { per_page: 100 } },
    );
    const raw = res.data.data;
    return Array.isArray(raw) ? raw : [];
  } catch (err) {
    if (axios.isAxiosError(err) && err.response?.status === 404) {
      return [];
    }
    throw err;
  }
}

export async function createDepartment(payload: {
  name: string;
  code?: string | null;
  description?: string | null;
  is_active?: boolean;
}): Promise<DepartmentRecord> {
  return unwrapData<DepartmentRecord>(
    apiClient.post<ApiResponse<DepartmentRecord>>('/departments', payload),
  );
}

export async function updateDepartment(
  id: Id,
  payload: {
    name: string;
    code?: string | null;
    description?: string | null;
    is_active?: boolean;
  },
): Promise<DepartmentRecord> {
  return unwrapData<DepartmentRecord>(
    apiClient.patch<ApiResponse<DepartmentRecord>>(`/departments/${id}`, payload),
  );
}

export async function deleteDepartment(id: Id): Promise<void> {
  await apiClient.delete(`/departments/${id}`);
}

// --- Specializations Master Data ---
export async function fetchSpecializations(): Promise<SpecializationRecord[]> {
  try {
    const res = await apiClient.get<
      ApiList<SpecializationRecord> | ApiResponse<SpecializationRecord[]>
    >('/specializations', { params: { per_page: 100 } });
    const raw = res.data.data;
    return Array.isArray(raw) ? raw : [];
  } catch (err) {
    if (axios.isAxiosError(err) && err.response?.status === 404) {
      return [];
    }
    throw err;
  }
}

export async function createSpecialization(payload: {
  name: string;
  department_id?: Id | null;
  description?: string | null;
  is_active?: boolean;
}): Promise<SpecializationRecord> {
  return unwrapData<SpecializationRecord>(
    apiClient.post<ApiResponse<SpecializationRecord>>('/specializations', payload),
  );
}

export async function updateSpecialization(
  id: Id,
  payload: {
    name: string;
    department_id?: Id | null;
    description?: string | null;
    is_active?: boolean;
  },
): Promise<SpecializationRecord> {
  return unwrapData<SpecializationRecord>(
    apiClient.patch<ApiResponse<SpecializationRecord>>(`/specializations/${id}`, payload),
  );
}

export async function deleteSpecialization(id: Id): Promise<void> {
  await apiClient.delete(`/specializations/${id}`);
}

export interface DoctorLeaveRecord {
  id: Id;
  doctor_id?: Id;
  start_date: string;
  end_date: string;
  reason?: string | null;
  status?: string;
}

export interface UpsertDoctorScheduleItem {
  day_of_week: number; // 0 = Sunday .. 6 = Saturday
  start_time: string;
  end_time: string;
  slot_duration_minutes: number;
  is_active: boolean;
}

export async function fetchMyDoctorProfile(userId?: Id): Promise<DoctorRecord | null> {
  if (userId == null) return null;
  const list = await fetchDoctors({ per_page: 100 });
  return list.items.find((d) => Number(d.user_id) === Number(userId)) ?? null;
}

export async function fetchDoctorSchedules(doctorId: Id): Promise<DoctorScheduleBlock[]> {
  try {
    const res = await apiClient.get<
      ApiList<DoctorScheduleBlock> | ApiResponse<DoctorScheduleBlock[]>
    >(`/doctors/${doctorId}/schedules`);
    const raw = res.data.data;
    return Array.isArray(raw) ? raw : [];
  } catch (err) {
    if (axios.isAxiosError(err) && err.response?.status === 404) {
      const doc = await fetchDoctor(doctorId);
      return doc.schedules ?? [];
    }
    throw err;
  }
}

export async function saveDoctorSchedules(
  doctorId: Id,
  schedules: UpsertDoctorScheduleItem[],
): Promise<DoctorScheduleBlock[]> {
  try {
    const res = await apiClient.put<
      ApiList<DoctorScheduleBlock> | ApiResponse<DoctorScheduleBlock[]>
    >(`/doctors/${doctorId}/schedules`, { schedules });
    const raw = res.data.data;
    return Array.isArray(raw) ? raw : [];
  } catch (err) {
    if (axios.isAxiosError(err) && err.response?.status === 405) {
      const res = await apiClient.post<
        ApiList<DoctorScheduleBlock> | ApiResponse<DoctorScheduleBlock[]>
      >(`/doctors/${doctorId}/schedules`, { schedules });
      const raw = res.data.data;
      return Array.isArray(raw) ? raw : [];
    }
    throw err;
  }
}

export async function fetchDoctorLeaves(doctorId: Id): Promise<DoctorLeaveRecord[]> {
  try {
    const res = await apiClient.get<
      ApiList<DoctorLeaveRecord> | ApiResponse<DoctorLeaveRecord[]>
    >(`/doctors/${doctorId}/leaves`);
    const raw = res.data.data;
    return Array.isArray(raw) ? raw : [];
  } catch (err) {
    if (axios.isAxiosError(err) && err.response?.status === 404) {
      return [];
    }
    throw err;
  }
}

export async function createDoctorLeave(
  doctorId: Id,
  payload: { start_date: string; end_date: string; reason?: string | null },
): Promise<DoctorLeaveRecord> {
  return unwrapData<DoctorLeaveRecord>(
    apiClient.post<ApiResponse<DoctorLeaveRecord>>(`/doctors/${doctorId}/leaves`, payload),
  );
}

export async function deleteDoctorLeave(doctorId: Id, leaveId: Id): Promise<void> {
  try {
    await apiClient.delete(`/doctors/${doctorId}/leaves/${leaveId}`);
  } catch (err) {
    if (axios.isAxiosError(err) && err.response?.status === 404) {
      await apiClient.delete(`/doctor-leaves/${leaveId}`);
      return;
    }
    throw err;
  }
}

