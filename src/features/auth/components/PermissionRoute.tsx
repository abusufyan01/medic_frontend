import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { usePermission } from '@/features/auth/hooks/usePermission';

interface PermissionRouteProps {
  permission: string | string[];
  children?: React.ReactNode;
}

export function PermissionRoute({ permission, children }: PermissionRouteProps) {
  const allowed = usePermission(permission);

  if (!allowed) {
    return <Navigate to="/403" replace />;
  }

  return children ? <>{children}</> : <Outlet />;
}