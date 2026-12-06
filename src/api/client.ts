import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import { tokenStore } from '@/lib/tokenStore';
import type { ApiErrorPayload, ApiErrorResponse, ApiList, ApiResponse } from '@/types/api';

export class NormalizedApiError extends Error {
  public readonly status: number;
  public readonly code: string;
  public readonly fields?: Record<string, string[]>;
  public readonly requestId?: string;

  constructor(status: number, payload: ApiErrorPayload) {
    super(payload.message);
    this.name = 'NormalizedApiError';
    this.status = status;
    this.code = payload.code;
    this.fields = payload.fields;
    this.requestId = payload.request_id;
  }
}

type UnauthorizedHandler = () => void;
let onUnauthorizedCallback: UnauthorizedHandler | null = null;

export const registerUnauthorizedHandler = (handler: UnauthorizedHandler): void => {
  onUnauthorizedCallback = handler;
};

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api/v1',
  withCredentials: false,
  timeout: 15000,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
});

// Request interceptor: attach in-memory Sanctum Bearer token
apiClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = tokenStore.getToken();
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor: normalize Laravel { error: { code, message, fields, request_id } }
apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ApiErrorResponse>) => {
    const status = error.response?.status ?? 0;
    const responseData = error.response?.data;
    const requestId =
      responseData?.error?.request_id ??
      (error.response?.headers?.['x-request-id'] as string | undefined);

    if (status === 401) {
      tokenStore.clearToken();
      if (onUnauthorizedCallback) {
        onUnauthorizedCallback();
      }
    }

    const payload: ApiErrorPayload = responseData?.error ?? {
      code: status === 0 ? 'NETWORK_ERROR' : `HTTP_${status}`,
      message:
        status === 0
          ? 'Unable to connect to the server. Please check your network.'
          : error.message || 'An unexpected error occurred.',
      request_id: requestId,
    };

    return Promise.reject(new NormalizedApiError(status, payload));
  },
);

/**
 * Helper to unwrap single-record { success, data } responses
 */
export async function unwrapData<T>(promise: Promise<{ data: ApiResponse<T> }>): Promise<T> {
  const res = await promise;
  return res.data.data;
}

/**
 * Helper to unwrap paginated { success, data, meta } list responses
 */
export async function unwrapList<T>(
  promise: Promise<{ data: ApiList<T> }>,
): Promise<{ items: T[]; meta: ApiList<T>['meta'] }> {
  const res = await promise;
  return {
    items: res.data.data,
    meta: res.data.meta,
  };
}