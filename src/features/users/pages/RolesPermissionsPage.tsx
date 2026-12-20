import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Shield } from 'lucide-react';
import { fetchRoles } from '@/api/users';
import { PageHeader } from '@/components/layout/PageHeader';
import { Badge } from '@/components/ui/Badge';
import { LoadingState } from '@/components/ui/LoadingState';
import { ErrorState } from '@/components/ui/ErrorState';
import { EmptyState } from '@/components/ui/EmptyState';

export function RolesPermissionsPage() {
  const [selectedRoleId, setSelectedRoleId] = useState<number | null>(null);

  const { data: roles, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['roles'],
    queryFn: fetchRoles,
  });

  if (isLoading) return <LoadingState message="Loading system roles and permissions..." />;
  if (isError) {
    return (
      <ErrorState
        title="Failed to load roles"
        error={error}
        onRetry={() => void refetch()}
      />
    );
  }
  if (!roles || roles.length === 0) {
    return <EmptyState title="No roles configured" description="No RBAC roles were returned." />;
  }

  const activeRole = roles.find((r) => r.id === selectedRoleId) ?? roles[0];
  const permNames = (activeRole.permissions ?? []).map((p) =>
    typeof p === 'string' ? p : p.name,
  );

  // Group permissions by resource prefix (e.g. "patients.view" -> "patients")
  const grouped = permNames.reduce<Record<string, string[]>>((acc, perm) => {
    const [resource] = perm.split('.');
    if (!acc[resource]) acc[resource] = [];
    acc[resource].push(perm);
    return acc;
  }, {});

  return (
    <div>
      <PageHeader
        eyebrow="Access Control"
        title="Roles & Permissions"
        subtitle="Read-only view of seeded RBAC roles and resource.action permissions."
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Role Selector List */}
        <div className="space-y-2.5 lg:col-span-4">
          {roles.map((role) => {
            const isSelected = role.id === activeRole.id;
            const count = role.permissions?.length ?? 0;
            return (
              <button
                key={role.id}
                type="button"
                onClick={() => setSelectedRoleId(role.id)}
                className={`flex w-full items-center justify-between rounded-xl border p-4 text-left transition ${
                  isSelected
                    ? 'border-teal-500/40 bg-teal-500/10 text-slate-900 dark:bg-teal-500/15 dark:text-white'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-[#1E323D] dark:bg-[#111E26] dark:text-slate-300 dark:hover:bg-[#15242D]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-500/15 text-teal-600 dark:text-teal-400">
                    <Shield className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold capitalize">{role.name}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      System role · Read-only
                    </p>
                  </div>
                </div>
                <Badge tone={isSelected ? 'teal' : 'neutral'}>{count} perms</Badge>
              </button>
            );
          })}
        </div>

        {/* Right Permission Matrix for Selected Role */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-8 dark:border-[#1E323D] dark:bg-[#111E26]">
          <div className="flex items-center justify-between border-b border-slate-200 pb-4 dark:border-[#1E323D]">
            <div>
              <h2 className="text-lg font-bold capitalize text-slate-900 dark:text-white">
                {activeRole.name} Permissions
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Enforced on every API endpoint via Laravel Policies and Gates
              </p>
            </div>
            <Badge tone="teal">{permNames.length} granted</Badge>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {Object.entries(grouped).map(([resource, perms]) => (
              <div
                key={resource}
                className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5 dark:border-[#1E323D] dark:bg-[#0D181F]"
              >
                <p className="text-xs font-bold uppercase tracking-wider text-teal-700 dark:text-teal-400">
                  {resource.replace('_', ' ')}
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {perms.map((p) => (
                    <span
                      key={p}
                      className="rounded-md border border-slate-200 bg-white px-2 py-0.5 font-mono text-xs text-slate-700 dark:border-[#1E323D] dark:bg-[#13222B] dark:text-slate-300"
                    >
                      {p}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}