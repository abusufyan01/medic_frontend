import { apiClient, ensureCsrfCookie } from '@/api/client';
import { tokenStore } from '@/lib/tokenStore';
import type { AuthUser, Role } from '@/types/api';

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPatientPayload {
  name: string;
  email: string;
  password: string;
  password_confirmation: string;
  patient_number: string;
  date_of_birth: string;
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

interface RawAuthEnvelope {
  data?: {
    user?: RawUserPayload;
    token?: string;
    access_token?: string;
  } & RawUserPayload;
  user?: RawUserPayload;
  token?: string;
  access_token?: string;
}

interface RawUserPayload {
  id: number;
  name: string;
  email: string;
  roles?: Array<Role | { name: Role }>;
  permissions?: Array<string | { name: string }>;
}

function normalizeUser(raw: RawUserPayload): AuthUser {
  const roles = (raw.roles ?? []).map((r) => (typeof r === 'string' ? r : r.name));
  const permissions = (raw.permissions ?? []).map((p) => (typeof p === 'string' ? p : p.name));

  return {
    id: raw.id,
    name: raw.name,
    email: raw.email,
    roles,
    permissions,
  };
}

function extractUserAndToken(payload: RawAuthEnvelope): { user: AuthUser; token: string | null } {
  const inner = payload.data ?? payload;
  const rawUser = (inner.user ?? inner) as RawUserPayload;
  const token = inner.token ?? inner.access_token ?? payload.token ?? payload.access_token ?? null;

  return {
    user: normalizeUser(rawUser),
    token,
  };
}

export async function loginRequest(credentials: LoginPayload): Promise<AuthUser> {
  try {
    await ensureCsrfCookie();
  } catch {
    // Ignore if backend uses pure Bearer tokens without stateful cookie endpoint
  }

  const response = await apiClient.post<RawAuthEnvelope>('/auth/login', credentials);
  const { user, token } = extractUserAndToken(response.data);
  if (token) {
    tokenStore.setToken(token);
  }
  return user;
}

export async function fetchCurrentUser(): Promise<AuthUser> {
  const response = await apiClient.get<RawAuthEnvelope>('/auth/me');
  const { user } = extractUserAndToken(response.data);
  return user;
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
): Promise<{ message: string }> {
  const response = await apiClient.post<{ message?: string; data?: { message?: string } }>(
    '/auth/register',
    payload,
  );
  return {
    message:
      response.data.data?.message ??
      response.data.message ??
      'Registration successful. Please check your email to verify your account.',
  };
}

export async function forgotPasswordRequest(
  payload: ForgotPasswordPayload,
): Promise<{ message: string }> {
  const response = await apiClient.post<{ message?: string; data?: { message?: string } }>(
    '/auth/forgot-password',
    payload,
  );
  return {
    message:
      response.data.data?.message ??
      response.data.message ??
      'If an account exists for that email, a password reset link has been sent.',
  };
}

export async function resetPasswordRequest(
  payload: ResetPasswordPayload,
): Promise<{ message: string }> {
  const response = await apiClient.post<{ message?: string; data?: { message?: string } }>(
    '/auth/reset-password',
    payload,
  );
  return {
    message:
      response.data.data?.message ??
      response.data.message ??
      'Your password has been reset. You may now sign in.',
  };
}