import { createContext } from 'react';
import type { LoginPayload } from '@/api/auth';
import type { AuthUser, Role } from '@/types/api';

export interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isInitializing: boolean;
  login: (credentials: LoginPayload) => Promise<AuthUser>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  hasPermission: (permission: string | string[]) => boolean;
  hasRole: (role: Role) => boolean;
  getLandingRoute: (targetUser?: AuthUser | null) => string;
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined);