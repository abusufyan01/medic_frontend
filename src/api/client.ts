import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import { tokenStore } from '@/lib/tokenStore';
import { triggerGlobalToast } from '@/app/toast/toastStore';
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
type ForbiddenHandler = () => void;

let onUnauthorizedCallback: UnauthorizedHandler | null = null;
let onForbiddenCallback: ForbiddenHandler | null = null;

export const registerUnauthorizedHandler = (handler: UnauthorizedHandler): void => {
  onUnauthorizedCallback = handler;
};

export const registerForbiddenHandler = (handler: ForbiddenHandler): void => {
  onForbiddenCallback = handler;
};

const apiHost =
  typeof window !== 'undefined' && window.location.hostname === 'localhost'
    ? 'http://localhost:8000/api/v1'
    : (import.meta.env.VITE_API_BASE_URL ?? 'http://127.0.0.1:8000/api/v1');

export const apiClient = axios.create({
  baseURL: apiHost,
  withCredentials: true,
  withXSRFToken: true,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
});

export async function ensureCsrfCookie(): Promise<void> {
  const rootUrl = apiHost.replace(/\/api\/v1\/?$/, '');
  await axios.get(`${rootUrl}/sanctum/csrf-cookie`, { withCredentials: true });
}

apiClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = tokenStore.getToken();
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  // Explicitly attach decoded XSRF-TOKEN cookie for Laravel Sanctum
  const xsrfMatch = document.cookie.match(/(?:^|;\s*)XSRF-TOKEN=([^;]*)/);
  if (xsrfMatch && config.headers && !config.headers['X-XSRF-TOKEN']) {
    config.headers['X-XSRF-TOKEN'] = decodeURIComponent(xsrfMatch[1]);
  }

  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ApiErrorResponse>) => {
    const status = error.response?.status ?? 0;
    const responseData = error.response?.data;
    const requestId =
      responseData?.error?.request_id ??
      (error.response?.headers?.['x-request-id'] as string | undefined);

    const payload: ApiErrorPayload = responseData?.error ?? {
      code: status === 0 ? 'NETWORK_ERROR' : `HTTP_${status}`,
      message:
        status === 0
          ? 'Unable to connect to the server. Please check your network.'
          : error.message || 'An unexpected error occurred.',
      request_id: requestId,
    };

    const isAuthBootstrap = error.config?.url?.includes('/auth/me');

    if (status === 401) {
      tokenStore.clearToken();
      if (onUnauthorizedCallback) {
        onUnauthorizedCallback();
      }
      if (!isAuthBootstrap) {
        triggerGlobalToast({
          variant: 'warning',
          title: 'Session expired',
          description: 'Please sign in again to continue.',
        });
      }
    } else if (status === 403) {
      triggerGlobalToast({
        variant: 'error',
        title: 'Access Denied (403)',
        description: payload.message || 'You do not have permission to perform this action.',
      });
      if (onForbiddenCallback && error.config?.method?.toLowerCase() === 'get') {
        onForbiddenCallback();
      }
    } else if (status === 409) {
      triggerGlobalToast({
        variant: 'warning',
        title: `Action Conflict (${payload.code})`,
        description: payload.message,
      });
    } else if (status === 422) {
      // Field errors are rendered inline by forms; notify only if no specific fields returned
      if (!payload.fields || Object.keys(payload.fields).length === 0) {
        triggerGlobalToast({
          variant: 'error',
          title: 'Validation Error',
          description: payload.message,
        });
      }
    } else if (status === 429 || status >= 500) {
      triggerGlobalToast({
        variant: 'error',
        title: status === 429 ? 'Too Many Requests' : 'Server Error',
        description: `${payload.message}${payload.request_id ? ` (Ref: ${payload.request_id})` : ''}`,
      });
    }

    return Promise.reject(new NormalizedApiError(status, payload));
  },
);

export async function unwrapData<T>(promise: Promise<{ data: ApiResponse<T> }>): Promise<T> {
  const res = await promise;
  return res.data.data;
}

export async function unwrapList<T>(
  promise: Promise<{ data: ApiList<T> }>,
): Promise<{ items: T[]; meta: ApiList<T>['meta'] }> {
  const res = await promise;
  return {
    items: res.data.data,
    meta: res.data.meta,
  };
}