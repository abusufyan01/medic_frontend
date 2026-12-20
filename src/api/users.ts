import { apiClient, unwrapData, unwrapList } from '@/api/client';
import type { ApiList, ApiResponse, Id, Role } from '@/types/api';

export interface SystemUser {
  id: Id;
  name: string;
  email: string;
  is_active: boolean;
  must_change_password?: boolean;
  last_login_at?: string | null;
  created_at?: string;
  roles: Array<Role | { id: Id; name: Role }>;
}

export interface RoleRecord {
  id: Id;
  name: Role;
  description?: string;
  is_system?: boolean;
  permissions: Array<string | { id: Id; name: string }>;
}

export interface PermissionRecord {
  id: Id;
  name: string;
  description?: string;
}

export interface UsersQueryParams {
  page?: number;
  per_page?: number;
  q?: string;
  role?: string;
  is_active?: string;
}

export interface CreateUserPayload {
  name: string;
  email: string;
  password: string;
  roles: Role[];
  is_active?: boolean;
}

export interface UpdateUserPayload {
  name: string;
  email: string;
  password?: string;
  roles?: Role[];
}

export function normalizeRoleNames(roles: SystemUser['roles']): Role[] {
  return (roles ?? []).map((r) => (typeof r === 'string' ? r : r.name));
}

export async function fetchUsers(params: UsersQueryParams) {
  return unwrapList<SystemUser>(
    apiClient.get<ApiList<SystemUser>>('/users', {
      params: {
        page: params.page ?? 1,
        per_page: params.per_page ?? 15,
        ...(params.q ? { q: params.q } : {}),
        ...(params.role ? { 'filter[role]': params.role, role: params.role } : {}),
        ...(params.is_active !== undefined && params.is_active !== ''
          ? { 'filter[is_active]': params.is_active, is_active: params.is_active }
          : {}),
      },
    }),
  );
}

export async function createUser(payload: CreateUserPayload): Promise<SystemUser> {
  return unwrapData<SystemUser>(apiClient.post<ApiResponse<SystemUser>>('/users', payload));
}

export async function updateUser(id: Id, payload: UpdateUserPayload): Promise<SystemUser> {
  return unwrapData<SystemUser>(apiClient.patch<ApiResponse<SystemUser>>(`/users/${id}`, payload));
}

export async function assignUserRoles(id: Id, roles: Role[]): Promise<SystemUser> {
  return unwrapData<SystemUser>(
    apiClient.put<ApiResponse<SystemUser>>(`/users/${id}/roles`, { roles }),
  );
}

export async function toggleUserStatus(id: Id, is_active: boolean): Promise<SystemUser> {
  return unwrapData<SystemUser>(
    apiClient.patch<ApiResponse<SystemUser>>(`/users/${id}/status`, { is_active }),
  );
}

const SYSTEM_ROLE_MATRIX: RoleRecord[] = [
  {
    id: 1,
    name: 'admin',
    description: 'Full hospital administration, master data, user management, and override controls.',
    is_system: true,
    permissions: [
      'users.view', 'users.create', 'users.update', 'users.deactivate',
      'roles.view', 'settings.view', 'settings.manage', 'audit_logs.view',
      'patients.view', 'patients.create', 'patients.update', 'patients.deactivate', 'patients.link_account',
      'departments.view', 'departments.manage', 'specializations.view', 'specializations.manage',
      'doctors.view', 'doctors.create', 'doctors.update', 'doctors.schedules.manage',
      'appointments.view', 'appointments.create', 'appointments.update', 'appointments.cancel', 'appointments.check_in',
      'consultations.view', 'consultations.create', 'consultations.update', 'consultations.complete',
      'prescriptions.view', 'prescriptions.create', 'prescriptions.cancel', 'medicines.manage',
      'medical_records.view', 'medical_records.create', 'medical_records.update',
      'admissions.view', 'admissions.create', 'admissions.update', 'admissions.discharge', 'admissions.override_discharge',
      'wards.manage', 'beds.view', 'beds.manage',
      'services.manage', 'invoices.view', 'invoices.create', 'invoices.update', 'invoices.issue', 'invoices.cancel', 'invoices.discount_override',
      'payments.view', 'payments.create', 'payments.refund', 'payments.approve_refund',
      'expenses.view', 'expenses.create', 'expenses.update', 'expenses.void',
      'reports.view', 'reports.export', 'notifications.view', 'failed_jobs.manage',
    ],
  },
  {
    id: 2,
    name: 'receptionist',
    description: 'Front-desk patient registration, appointment scheduling, check-in, and inpatient bed admissions.',
    is_system: true,
    permissions: [
      'patients.view', 'patients.create', 'patients.update', 'patients.link_account',
      'departments.view', 'specializations.view', 'doctors.view',
      'appointments.view', 'appointments.create', 'appointments.update', 'appointments.cancel', 'appointments.check_in',
      'admissions.view', 'admissions.create', 'admissions.update', 'admissions.discharge',
      'beds.view',
      'invoices.view', 'invoices.create', 'invoices.issue', 'payments.view', 'payments.create',
      'notifications.view',
    ],
  },
  {
    id: 3,
    name: 'doctor',
    description: 'Clinical consultations, diagnoses, prescriptions, medical records, and patient timeline.',
    is_system: true,
    permissions: [
      'patients.view', 'doctors.view',
      'appointments.view',
      'consultations.view', 'consultations.create', 'consultations.update', 'consultations.complete',
      'prescriptions.view', 'prescriptions.create', 'prescriptions.cancel',
      'medical_records.view', 'medical_records.create', 'medical_records.update',
      'admissions.view', 'beds.view',
      'notifications.view',
    ],
  },
  {
    id: 4,
    name: 'accountant',
    description: 'Billing operations, invoice issuance, payment collection, refunds, expenses, and financial reports.',
    is_system: true,
    permissions: [
      'patients.view', 'services.manage',
      'invoices.view', 'invoices.create', 'invoices.update', 'invoices.issue', 'invoices.cancel',
      'payments.view', 'payments.create', 'payments.refund', 'payments.approve_refund',
      'expenses.view', 'expenses.create', 'expenses.update', 'expenses.void',
      'reports.view', 'reports.export',
      'notifications.view',
    ],
  },
  {
    id: 5,
    name: 'patient',
    description: 'Self-service portal for appointments, prescriptions, medical records, and online invoice payments.',
    is_system: true,
    permissions: [
      'appointments.view', 'appointments.create', 'appointments.cancel',
      'prescriptions.view',
      'medical_records.view',
      'invoices.view', 'payments.view',
      'notifications.view',
    ],
  },
];

export async function fetchRoles(): Promise<RoleRecord[]> {
  // Verify backend RBAC gate (roles.view) before returning the seeded system matrix
  await apiClient.get('/access/check');
  return SYSTEM_ROLE_MATRIX;
}

export async function fetchPermissions(): Promise<PermissionRecord[]> {
  const res = await apiClient.get<{ data: PermissionRecord[] }>('/permissions');
  return res.data.data;
}