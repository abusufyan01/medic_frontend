import { useQuery } from '@tanstack/react-query';
import { RefreshCw, CheckCircle2, AlertCircle, Server } from 'lucide-react';
import { fetchApiHealth } from '@/api/health';
import { NormalizedApiError } from '@/api/client';

export function HealthCheckPage() {
  const appName = import.meta.env.VITE_APP_NAME || 'MediCore HMS';
  const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api/v1';

  const { data, isLoading, isError, error, refetch, isFetching } = useQuery({
    queryKey: ['system', 'health'],
    queryFn: fetchApiHealth,
  });

  const apiError = error instanceof NormalizedApiError ? error : null;

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-slate-50 p-6">
      <div className="w-full max-w-xl rounded-xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1 text-xs font-medium text-teal-700 ring-1 ring-inset ring-teal-600/20">
            <Server className="h-3.5 w-3.5" />
            Phase 0 Integration Gate (P0-T6)
          </span>

          <button
            type="button"
            onClick={() => void refetch()}
            disabled={isFetching}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 shadow-sm hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-teal-600 disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isFetching ? 'animate-spin' : ''}`} />
            {isFetching ? 'Checking...' : 'Re-check API'}
          </button>
        </div>

        <h1 className="mt-4 text-2xl font-semibold tracking-tight text-slate-900">{appName}</h1>
        <p className="mt-1 text-sm text-slate-600">
          Target API Endpoint:{' '}
          <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs text-slate-800">
            {apiBaseUrl}/health
          </code>
        </p>

        <div className="mt-6">
          {isLoading && (
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
              Connecting to Laravel API...
            </div>
          )}

          {isError && (
            <div
              role="alert"
              className="rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800"
            >
              <div className="flex items-center gap-2 font-semibold">
                <AlertCircle className="h-4 w-4 text-rose-600" />
                <span>API Health Check Failed</span>
              </div>
              <p className="mt-1">
                {apiError?.message || 'Could not reach /api/v1/health. Verify Laravel server and CORS.'}
              </p>
              {apiError?.code && (
                <p className="mt-1 font-mono text-xs text-rose-700">
                  Code: {apiError.code} {apiError.requestId ? `| Request ID: ${apiError.requestId}` : ''}
                </p>
              )}
            </div>
          )}

          {data && !isError && (
            <div className="rounded-lg border border-emerald-200 bg-emerald-50/70 p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 font-semibold text-emerald-900">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  <span>Connected to MediCore Backend</span>
                </div>
                <span className="rounded bg-emerald-100 px-2 py-0.5 font-mono text-xs font-medium text-emerald-800 tabular-nums">
                  {data.latencyMs} ms
                </span>
              </div>

              <pre className="mt-3 overflow-x-auto rounded-md border border-emerald-200 bg-white p-3 font-mono text-xs text-slate-800">
                {JSON.stringify(data.payload, null, 2)}
              </pre>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}