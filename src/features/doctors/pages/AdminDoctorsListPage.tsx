import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CalendarClock, Edit2, Plus, Search, UserX } from 'lucide-react';
import {
  deactivateDoctor,
  fetchDoctors,
  getDoctorDepartmentName,
  getDoctorDisplayName,
  getDoctorSpecializationName,
  type DoctorRecord,
} from '@/api/doctors';
import { fetchSettings } from '@/api/settings';
import { NormalizedApiError } from '@/api/client';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { LoadingState } from '@/components/ui/LoadingState';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { Pagination } from '@/components/ui/Pagination';
import { DoctorSubNav } from '@/features/doctors/components/DoctorSubNav';
import { DeactivateDoctorModal } from '@/features/doctors/components/DeactivateDoctorModal';
import { useDebounce } from '@/hooks/useDebounce';
import { useToast } from '@/app/toast/toastStore';

export function AdminDoctorsListPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const page = Number(searchParams.get('page') ?? '1');
  const qParam = searchParams.get('q') ?? '';
  const [searchInput, setSearchInput] = useState(qParam);
  const debouncedSearch = useDebounce(searchInput, 350);

  const [doctorToDeactivate, setDoctorToDeactivate] = useState<DoctorRecord | null>(null);
  const [deactivateError, setDeactivateError] = useState<string | null>(null);

  const { data: settings } = useQuery({
    queryKey: ['settings'],
    queryFn: fetchSettings,
    staleTime: 5 * 60 * 1000,
  });

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['doctors', 'admin', { page, q: debouncedSearch }],
    queryFn: () => fetchDoctors({ page, per_page: 15, q: debouncedSearch }),
  });

  const deactivateMutation = useMutation({
    mutationFn: (id: number) => deactivateDoctor(id),
    onSuccess: () => {
      toast({
        variant: 'success',
        title: 'Doctor deactivated',
        description: `${
          doctorToDeactivate ? getDoctorDisplayName(doctorToDeactivate) : 'Doctor'
        } has been deactivated.`,
      });
      setDoctorToDeactivate(null);
      setDeactivateError(null);
      void queryClient.invalidateQueries({ queryKey: ['doctors'] });
    },
    onError: (err) => {
      if (err instanceof NormalizedApiError) {
        setDeactivateError(err.message);
        return;
      }
      if (err instanceof Error && err.message) {
        setDeactivateError(err.message);
        return;
      }
      setDeactivateError(
        'Unable to deactivate doctor. Ensure no upcoming appointments remain.',
      );
    },
  });

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== 'page') next.delete('page');
    setSearchParams(next);
  };

  const currency = settings?.currency ?? 'PKR';

  return (
    <div>
      <PageHeader
        eyebrow="Admin · Clinical Staff"
        title="Doctors & Master Data"
        subtitle="Manage doctor user accounts, consultation fees, schedules, departments, and specializations."
        actions={
          <Link to="/admin/doctors/new">
            <Button>
              <Plus className="h-4 w-4" />
              Add Doctor
            </Button>
          </Link>
        }
      />

      <DoctorSubNav />

      {/* Search Bar */}
      <div className="mb-5 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-[#1E323D] dark:bg-[#111E26]">
        <div className="relative max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={searchInput}
            onChange={(e) => {
              setSearchInput(e.target.value);
              updateParam('q', e.target.value);
            }}
            placeholder="Search doctors by name, specialization, or license..."
            aria-label="Search doctors"
            className="block w-full rounded-lg border border-slate-300 bg-slate-50 py-2 pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-500 focus:bg-white focus:outline-none dark:border-[#1E323D] dark:bg-[#0D181F] dark:text-slate-100"
          />
        </div>
      </div>

      {isLoading ? (
        <LoadingState message="Loading doctors..." />
      ) : isError ? (
        <ErrorState title="Failed to load doctors" error={error} onRetry={() => void refetch()} />
      ) : !data || data.items.length === 0 ? (
        <EmptyState
          title="No doctors registered"
          description="Create your first doctor account and clinical profile to enable appointment scheduling."
          action={
            <Link to="/admin/doctors/new">
              <Button>
                <Plus className="h-4 w-4" />
                Add Doctor
              </Button>
            </Link>
          }
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-[#1E323D] dark:bg-[#111E26]">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm dark:divide-[#1E323D]">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:bg-[#0D181F] dark:text-slate-400">
                <tr>
                  <th className="px-5 py-3.5">Doctor</th>
                  <th className="px-5 py-3.5">Specialization &amp; Dept</th>
                  <th className="px-5 py-3.5">Fee &amp; Slot</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-[#1E323D]">
                {data.items.map((doc) => {
                  const isActive = doc.is_active !== false;
                  return (
                    <tr
                      key={doc.id}
                      className="transition hover:bg-slate-50/70 dark:hover:bg-[#15242D]"
                    >
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-slate-900 dark:text-white">
                          {getDoctorDisplayName(doc)}
                        </p>
                        {doc.user?.email && (
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {doc.user.email}
                          </p>
                        )}
                      </td>
                      <td className="px-5 py-3.5">
                        <Badge tone="teal">
                          {getDoctorSpecializationName(doc) || 'General'}
                        </Badge>
                        {getDoctorDepartmentName(doc) && (
                          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                            {getDoctorDepartmentName(doc)}
                          </p>
                        )}
                      </td>
                      <td className="px-5 py-3.5 font-mono text-xs">
                        <p className="font-semibold text-slate-900 dark:text-white">
                          {currency} {Number(doc.consultation_fee ?? 0).toLocaleString()}
                        </p>
                        <p className="text-slate-500 dark:text-slate-400">
                          {doc.slot_duration_minutes ?? 15} min slot
                        </p>
                      </td>
                      <td className="px-5 py-3.5">
                        <Badge tone={isActive ? 'emerald' : 'rose'}>
                          {isActive ? 'Active' : 'Inactive'}
                        </Badge>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex items-center justify-end gap-2">
                          <Link
                            to={`/admin/doctors/${doc.id}/schedule`}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-[#1E323D] dark:bg-[#13222B] dark:text-slate-200 dark:hover:bg-[#192C38]"
                          >
                            <CalendarClock className="h-3.5 w-3.5" />
                            Schedule
                          </Link>
                          <Link
                            to={`/admin/doctors/${doc.id}/edit`}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-[#1E323D] dark:bg-[#13222B] dark:text-slate-200 dark:hover:bg-[#192C38]"
                          >
                            <Edit2 className="h-3.5 w-3.5" />
                            Edit
                          </Link>
                          {isActive && (
                            <button
                              type="button"
                              onClick={() => {
                                setDeactivateError(null);
                                setDoctorToDeactivate(doc);
                              }}
                              className="inline-flex items-center gap-1 rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-500/20 dark:text-rose-300"
                            >
                              <UserX className="h-3.5 w-3.5" />
                              Deactivate
                            </button>
                          )}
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

      <DeactivateDoctorModal
        doctor={doctorToDeactivate}
        isSubmitting={deactivateMutation.isPending}
        errorMessage={deactivateError}
        onClose={() => {
          setDoctorToDeactivate(null);
          setDeactivateError(null);
        }}
        onConfirm={() => {
          if (doctorToDeactivate) {
            deactivateMutation.mutate(doctorToDeactivate.id);
          }
        }}
      />
    </div>
  );
}