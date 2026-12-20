import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Edit2, Search, UserCheck, UserPlus, UserX } from 'lucide-react';
import {
  fetchUsers,
  normalizeRoleNames,
  toggleUserStatus,
  type SystemUser,
} from '@/api/users';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { LoadingState } from '@/components/ui/LoadingState';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { Pagination } from '@/components/ui/Pagination';
import { Modal } from '@/components/ui/Modal';
import { Can } from '@/features/auth/components/Can';
import { UserFormModal } from '@/features/users/components/UserFormModal';
import { useDebounce } from '@/hooks/useDebounce';
import { useToast } from '@/app/toast/toastStore';
import { formatDateTime } from '@/lib/formatters';

export function UsersListPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const page = Number(searchParams.get('page') ?? '1');
  const qParam = searchParams.get('q') ?? '';
  const roleFilter = searchParams.get('role') ?? '';
  const statusFilter = searchParams.get('is_active') ?? '';

  const [searchInput, setSearchInput] = useState(qParam);
  const debouncedSearch = useDebounce(searchInput, 350);

  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<SystemUser | null>(null);
  const [confirmToggleUser, setConfirmToggleUser] = useState<SystemUser | null>(null);

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (value) {
      next.set(key, value);
    } else {
      next.delete(key);
    }
    if (key !== 'page') next.delete('page');
    setSearchParams(next);
  };

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['users', { page, q: debouncedSearch, role: roleFilter, is_active: statusFilter }],
    queryFn: () =>
      fetchUsers({
        page,
        q: debouncedSearch,
        role: roleFilter,
        is_active: statusFilter,
      }),
  });

  const statusMutation = useMutation({
    mutationFn: (target: SystemUser) => toggleUserStatus(target.id, !target.is_active),
    onSuccess: (updated) => {
      toast({
        variant: 'success',
        title: updated.is_active ? 'User activated' : 'User deactivated',
        description: `${updated.name} is now ${updated.is_active ? 'active' : 'inactive'}.`,
      });
      setConfirmToggleUser(null);
      void queryClient.invalidateQueries({ queryKey: ['users'] });
    },
    onError: () => {
      setConfirmToggleUser(null);
    },
  });

  return (
    <div>
      <PageHeader
        eyebrow="Administration"
        title="User Management"
        subtitle="Manage staff accounts, role assignments, and active login access."
        actions={
          <Can permission="users.create">
            <Button
              onClick={() => {
                setEditingUser(null);
                setFormModalOpen(true);
              }}
            >
              <UserPlus className="h-4 w-4" />
              New User
            </Button>
          </Can>
        }
      />

      {/* Search & Filter Toolbar */}
      <div className="mb-5 grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-4 dark:border-[#1E323D] dark:bg-[#111E26]">
        <div className="relative sm:col-span-2">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={searchInput}
            onChange={(e) => {
              setSearchInput(e.target.value);
              updateParam('q', e.target.value);
            }}
            placeholder="Search by name or email..."
            aria-label="Search users"
            className="block w-full rounded-lg border border-slate-300 bg-slate-50 py-2 pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-500 focus:bg-white focus:outline-none dark:border-[#1E323D] dark:bg-[#0D181F] dark:text-slate-100"
          />
        </div>

        <select
          aria-label="Filter by role"
          value={roleFilter}
          onChange={(e) => updateParam('role', e.target.value)}
          className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-teal-500 focus:outline-none dark:border-[#1E323D] dark:bg-[#0D181F] dark:text-slate-100"
        >
          <option value="">All Roles</option>
          <option value="admin">Admin</option>
          <option value="receptionist">Receptionist</option>
          <option value="doctor">Doctor</option>
          <option value="accountant">Accountant</option>
          <option value="patient">Patient</option>
        </select>

        <select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) => updateParam('is_active', e.target.value)}
          className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-teal-500 focus:outline-none dark:border-[#1E323D] dark:bg-[#0D181F] dark:text-slate-100"
        >
          <option value="">All Statuses</option>
          <option value="1">Active</option>
          <option value="0">Inactive</option>
        </select>
      </div>

      {/* Table States */}
      {isLoading ? (
        <LoadingState message="Loading system users..." />
      ) : isError ? (
        <ErrorState title="Failed to load users" error={error} onRetry={() => void refetch()} />
      ) : !data || data.items.length === 0 ? (
        <EmptyState
          title="No users found"
          description="No user accounts match your current search or role filter."
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-[#1E323D] dark:bg-[#111E26]">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm dark:divide-[#1E323D]">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:bg-[#0D181F] dark:text-slate-400">
                <tr>
                  <th className="px-5 py-3.5">User</th>
                  <th className="px-5 py-3.5">Roles</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Created</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-[#1E323D]">
                {data.items.map((u) => {
                  const roles = normalizeRoleNames(u.roles);
                  return (
                    <tr
                      key={u.id}
                      className="transition hover:bg-slate-50/70 dark:hover:bg-[#15242D]"
                    >
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-slate-900 dark:text-white">{u.name}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">{u.email}</p>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex flex-wrap gap-1.5">
                          {roles.map((r) => (
                            <Badge key={r} tone={r === 'admin' ? 'indigo' : 'teal'}>
                              {r}
                            </Badge>
                          ))}
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <Badge tone={u.is_active ? 'emerald' : 'rose'}>
                          {u.is_active ? 'Active' : 'Inactive'}
                        </Badge>
                      </td>
                      <td className="px-5 py-3.5 font-mono text-xs text-slate-500 dark:text-slate-400">
                        {formatDateTime(u.created_at)}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex items-center gap-2">
                          <Can permission="users.update">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingUser(u);
                                setFormModalOpen(true);
                              }}
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-[#1E323D] dark:bg-[#13222B] dark:text-slate-200 dark:hover:bg-[#192C38]"
                            >
                              <Edit2 className="h-3.5 w-3.5" />
                              Edit
                            </button>
                          </Can>

                          <Can permission="users.deactivate">
                            <button
                              type="button"
                              onClick={() => setConfirmToggleUser(u)}
                              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium ${
                                u.is_active
                                  ? 'border-rose-500/30 bg-rose-500/10 text-rose-700 hover:bg-rose-500/20 dark:text-rose-300'
                                  : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 hover:bg-emerald-500/20 dark:text-emerald-300'
                              }`}
                            >
                              {u.is_active ? (
                                <>
                                  <UserX className="h-3.5 w-3.5" />
                                  Deactivate
                                </>
                              ) : (
                                <>
                                  <UserCheck className="h-3.5 w-3.5" />
                                  Activate
                                </>
                              )}
                            </button>
                          </Can>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <Pagination meta={data.meta} onPageChange={(p) => updateParam('page', String(p))} />
        </div>
      )}

      {/* Create / Edit Modal */}
      <UserFormModal
        isOpen={formModalOpen}
        onClose={() => setFormModalOpen(false)}
        editingUser={editingUser}
        onSuccess={() => void queryClient.invalidateQueries({ queryKey: ['users'] })}
      />

      {/* Activate / Deactivate Confirmation Modal */}
      <Modal
        isOpen={Boolean(confirmToggleUser)}
        onClose={() => setConfirmToggleUser(null)}
        title={confirmToggleUser?.is_active ? 'Deactivate User Account' : 'Activate User Account'}
        description={
          confirmToggleUser?.is_active
            ? `Are you sure you want to deactivate ${confirmToggleUser?.name}? They will immediately lose access to the system. Note: the last active Admin cannot be deactivated (AR-10).`
            : `Restore login access for ${confirmToggleUser?.name}?`
        }
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => setConfirmToggleUser(null)}
              disabled={statusMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              variant={confirmToggleUser?.is_active ? 'danger' : 'primary'}
              isLoading={statusMutation.isPending}
              onClick={() => confirmToggleUser && statusMutation.mutate(confirmToggleUser)}
            >
              {confirmToggleUser?.is_active ? 'Confirm Deactivate' : 'Confirm Activate'}
            </Button>
          </>
        }
      >
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Target account:{' '}
          <span className="font-semibold text-slate-900 dark:text-white">
            {confirmToggleUser?.email}
          </span>
        </p>
      </Modal>
    </div>
  );
}