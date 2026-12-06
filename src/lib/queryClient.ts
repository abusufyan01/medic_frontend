import { QueryClient } from '@tanstack/react-query';
import { NormalizedApiError } from '@/api/client';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30 * 1000,
      refetchOnWindowFocus: false,
      retry: (failureCount, error) => {
        if (error instanceof NormalizedApiError) {
          // Never retry auth, permission, conflict, or validation errors
          if ([401, 403, 404, 409, 422].includes(error.status)) {
            return false;
          }
        }
        return failureCount < 1;
      },
    },
    mutations: {
      retry: false,
    },
  },
});