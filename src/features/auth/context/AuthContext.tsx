import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {
  fetchCurrentUser,
  loginRequest,
  logoutRequest,
  type LoginPayload,
} from '@/api/auth';
import { registerUnauthorizedHandler } from '@/api/client';
import { AuthContext, type AuthContextValue } from '@/features/auth/context/authContextObject';
import type { AuthUser, Role } from '@/types/api';

// const ROLE_LANDING_ROUTES: Record<Role, string> = {
//   admin: '/admin',
//   receptionist: '/reception',
//   doctor: '/doctor',
//   accountant: '/finance',
//   patient: '/portal',
// };


export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isInitializing, setIsInitializing] = useState<boolean>(true);
  const queryClient = useQueryClient();

  const clearAuthSession = useCallback(() => {
    setUser(null);
    queryClient.clear();
  }, [queryClient]);

  useEffect(() => {
    registerUnauthorizedHandler(() => {
      clearAuthSession();
    });
  }, [clearAuthSession]);

  useEffect(() => {
    let isMounted = true;

    async function bootstrapSession() {
      try {
        const currentUser = await fetchCurrentUser();
        if (isMounted) {
          setUser(currentUser);
        }
      } catch {
        if (isMounted) {
          setUser(null);
        }
      } finally {
        if (isMounted) {
          setIsInitializing(false);
        }
      }
    }

    void bootstrapSession();

    return () => {
      isMounted = false;
    };
  }, []);

  const login = useCallback(async (credentials: LoginPayload): Promise<AuthUser> => {
    const authenticatedUser = await loginRequest(credentials);
    setUser(authenticatedUser);
    return authenticatedUser;
  }, []);

  const logout = useCallback(async (): Promise<void> => {
    try {
      await logoutRequest();
    } finally {
      clearAuthSession();
    }
  }, [clearAuthSession]);

  const refreshUser = useCallback(async (): Promise<void> => {
    const updatedUser = await fetchCurrentUser();
    setUser(updatedUser);
  }, []);

  const hasPermission = useCallback(
    (permission: string | string[]): boolean => {
      if (!user) return false;
      const required = Array.isArray(permission) ? permission : [permission];
      return required.some((perm) => user.permissions.includes(perm));
    },
    [user],
  );

  const hasRole = useCallback(
    (role: Role): boolean => {
      if (!user) return false;
      return user.roles.includes(role);
    },
    [user],
  );

  const getLandingRoute = useCallback(
  (targetUser?: AuthUser | null): string => {
    const active = targetUser ?? user;
    if (!active || !active.roles?.length) return '/login';

    if (active.roles.includes('admin')) return '/admin';
    if (active.roles.includes('receptionist')) return '/reception';
    if (active.roles.includes('doctor')) return '/doctor';
    if (active.roles.includes('accountant')) return '/finance';
    if (active.roles.includes('patient')) return '/portal';

    return '/login';
  },
  [user],
);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isInitializing,
      login,
      logout,
      refreshUser,
      hasPermission,
      hasRole,
      getLandingRoute,
    }),
    [user, isInitializing, login, logout, refreshUser, hasPermission, hasRole, getLandingRoute],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}