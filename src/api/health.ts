import { apiClient } from '@/api/client';

export interface HealthResponse {
  success?: boolean;
  status?: string;
  message?: string;
  timestamp?: string;
  data?: {
    status?: string;
    service?: string;
    version?: string;
    database?: string;
    timestamp?: string;
  };
}

export async function fetchApiHealth(): Promise<{
  payload: HealthResponse;
  latencyMs: number;
}> {
  const start = performance.now();
  const response = await apiClient.get<HealthResponse>('/health');
  const latencyMs = Math.round(performance.now() - start);

  return {
    payload: response.data,
    latencyMs,
  };
}