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
  email?: string | null;
  phone?: string | null;
  user?: {
    id: Id;
    name: string;
    email?: string;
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

export function getDoctorSpecializationName(doc: DoctorRecord): string {
  if (!doc.specialization) return 'General Medicine';
  if (typeof doc.specialization === 'string') return doc.specialization;
  return doc.specialization.name || 'General Medicine';
}

export function getDoctorDepartmentName(doc: DoctorRecord): string {
  if (!doc.department) return '';
  if (typeof doc.department === 'string') return doc.department;
  return doc.department.name || '';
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