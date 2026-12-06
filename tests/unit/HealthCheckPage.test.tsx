import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { describe, expect, it, vi } from 'vitest';
import { HealthCheckPage } from '@/app/HealthCheckPage';
import * as healthApi from '@/api/health';

describe('HealthCheckPage', () => {
  it('displays connected status and payload when /health succeeds', async () => {
    vi.spyOn(healthApi, 'fetchApiHealth').mockResolvedValueOnce({
      latencyMs: 24,
      payload: {
        success: true,
        data: { status: 'ok', service: 'medicore-api' },
      },
    });

    const testClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    render(
      <QueryClientProvider client={testClient}>
        <HealthCheckPage />
      </QueryClientProvider>,
    );

    expect(await screen.findByText(/Connected to MediCore Backend/i)).toBeInTheDocument();
    expect(screen.getByText(/24 ms/i)).toBeInTheDocument();
    expect(screen.getByText(/medicore-api/i)).toBeInTheDocument();
  });
});