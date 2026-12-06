import { useAuth } from '@/features/auth/hooks/useAuth';

export function usePermission(permission: string | string[]): boolean {
  const { hasPermission } = useAuth();
  return hasPermission(permission);
}