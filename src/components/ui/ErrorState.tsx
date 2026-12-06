import { AlertCircle, RefreshCw } from 'lucide-react';
import { NormalizedApiError } from '@/api/client';
import { Button } from '@/components/ui/Button';

interface ErrorStateProps {
  title?: string;
  error: unknown;
  onRetry?: () => void;
}

export function ErrorState({
  title = 'Unable to load data',
  error,
  onRetry,
}: ErrorStateProps) {
  const apiErr = error instanceof NormalizedApiError ? error : null;
  const message =
    apiErr?.message ??
    (error instanceof Error ? error.message : 'An unexpected error occurred while fetching data.');

  return (
    <div
      role="alert"
      className="rounded-xl border border-rose-500/30 bg-rose-500/5 p-6 dark:bg-rose-500/10"
    >
      <div className="flex items-start gap-3">
        <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-500" />
        <div className="flex-1">
          <h3 className="text-sm font-semibold text-rose-800 dark:text-rose-200">{title}</h3>
          <p className="mt-1 text-sm text-rose-700 dark:text-rose-300">{message}</p>
          {apiErr?.requestId && (
            <p className="mt-1.5 font-mono text-xs text-rose-600/80 dark:text-rose-300/70">
              Request ID: {apiErr.requestId}
            </p>
          )}
          {onRetry && (
            <div className="mt-4">
              <Button variant="secondary" size="sm" onClick={onRetry}>
                <RefreshCw className="h-3.5 w-3.5" />
                Try again
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}