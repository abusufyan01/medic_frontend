import { apiClient, ensureCsrfCookie, unwrapData } from '@/api/client';
import { tokenStore } from '@/lib/tokenStore';
import type { ApiResponse, AuthUser, Role } from '@/types/api';

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPatientPayload {
  name: string;
  email: string;
  patient_number: string;
  date_of_birth: string;
  password: string;
  password_confirmation: string;
}

export interface ForgotPasswordPayload {
  email: string;
}

export interface ResetPasswordPayload {
  token: string;
  email: string;
  password: string;
  password_confirmation: string;
}

export interface MessageResponse {
  message: string;
}

interface RawAuthUser {
  id: number;
  name: string;
  email: string;
  is_active?: boolean;
  must_change_password?: boolean;
  roles?: Array<Role | { id: number; name: Role }>;
  permissions?: Array<string | { id: number; name: string }>;
  patient_id?: number | null;
  doctor_id?: number | null;
}

function normalizeAuthUser(raw: RawAuthUser): AuthUser {
  const roles: Role[] = Array.isArray(raw.roles)
    ? raw.roles.map((r) => (typeof r === 'string' ? r : r.name)).filter(Boolean)
    : [];

  const permissions: string[] = Array.isArray(raw.permissions)
    ? raw.permissions.map((p) => (typeof p === 'string' ? p : p.name)).filter(Boolean)
    : [];

  return {
    ...raw,
    roles,
    permissions,
  };
}

export async function fetchCurrentUser(): Promise<AuthUser> {
  const raw = await unwrapData<RawAuthUser>(apiClient.get<ApiResponse<RawAuthUser>>('/auth/me'));
  return normalizeAuthUser(raw);
}

export async function loginRequest(payload: LoginPayload): Promise<AuthUser> {
  await ensureCsrfCookie();
  const res = await apiClient.post('/auth/login', payload);
  const body = res.data?.data ?? res.data;

  const token: string | undefined =
    body?.token ?? body?.access_token ?? body?.plainTextToken ?? res.data?.token;
  if (token) {
    tokenStore.setToken(token);
  }

  const userObj: RawAuthUser | null = body?.user ?? (body?.id && body?.email ? body : null);
  if (userObj && Array.isArray(userObj.permissions)) {
    return normalizeAuthUser(userObj);
  }

  return fetchCurrentUser();
}

export async function logoutRequest(): Promise<void> {
  try {
    await apiClient.post('/auth/logout');
  } finally {
    tokenStore.clearToken();
  }
}

export async function registerPatientRequest(
  payload: RegisterPatientPayload,
): Promise<MessageResponse> {
  return unwrapData<MessageResponse>(
    apiClient.post<ApiResponse<MessageResponse>>('/auth/register', payload),
  );
}

export async function forgotPasswordRequest(
  payload: ForgotPasswordPayload,
): Promise<MessageResponse> {
  return unwrapData<MessageResponse>(
    apiClient.post<ApiResponse<MessageResponse>>('/auth/forgot-password', payload),
  );
}

export async function resetPasswordRequest(
  payload: ResetPasswordPayload,
): Promise<MessageResponse> {
  return unwrapData<MessageResponse>(
    apiClient.post<ApiResponse<MessageResponse>>('/auth/reset-password', payload),
  );
}