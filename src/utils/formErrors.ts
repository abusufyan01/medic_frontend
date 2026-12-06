import type { FieldValues, Path, UseFormSetError } from 'react-hook-form';
import { NormalizedApiError } from '@/api/client';

export function applyServerFieldErrors<T extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<T>,
): string | null {
  if (!(error instanceof NormalizedApiError)) {
    return error instanceof Error ? error.message : 'An unexpected error occurred.';
  }

  if (error.status === 422 && error.fields) {
    Object.entries(error.fields).forEach(([field, messages]) => {
      if (messages && messages.length > 0) {
        setError(field as Path<T>, {
          type: 'server',
          message: messages[0],
        });
      }
    });
  }

  return error.message;
}