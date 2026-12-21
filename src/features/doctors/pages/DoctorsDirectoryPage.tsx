import { useState } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { RotateCcw, Search, Stethoscope } from 'lucide-react';
import { fetchDoctors, getDoctorDepartmentName,
  getDoctorSpecializationName, } from '@/api/doctors';
import { fetchSettings } from '@/api/settings';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/Button';
import { LoadingState } from '@/components/ui/LoadingState';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { Pagination } from '@/components/ui/Pagination';
import { DoctorCard } from '@/features/doctors/components/DoctorCard';
import { useDebounce } from '@/hooks/useDebounce';

const COMMON_SPECIALIZATIONS = [
  'Cardiology',
  'Dermatology',
  'ENT',
  'General Medicine',
  'Gynecology',
  'Neurology',
  'Orthopedics',
  'Pediatrics',
];

export function DoctorsDirectoryPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();

  const isPortal = location.pathname.startsWith('/portal');
  const isAdmin = location.pathname.startsWith('/admin');

  const page = Number(searchParams.get('page') ?? '1');
  const qParam = searchParams.get('q') ?? '';
  const specFilter = searchParams.get('specialization') ?? '';

  const [searchInput, setSearchInput] = useState(qParam);
  const debouncedSearch = useDebounce(searchInput, 350);

  const { hasPermission } = useAuth();
  const canViewSettings = hasPermission('settings.view');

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

  const resetFilters = () => {
    setSearchInput('');
    setSearchParams(new URLSearchParams());
  };

  const { data: settings } = useQuery({
    queryKey: ['settings'],
    queryFn: fetchSettings,
    enabled: canViewSettings,
    staleTime: 5 * 60 * 1000,
    retry: false,
  });

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['doctors', { page, q: debouncedSearch, specialization: specFilter }],
    queryFn: () =>
      fetchDoctors({
        page,
        per_page: 12,
        q: debouncedSearch,
        specialization: specFilter,
        is_active: '1',
      }),
  });

  // Merge preset specializations with any specializations returned by the API
  const availableSpecializations = Array.from(
  new Set([
    ...COMMON_SPECIALIZATIONS,
    ...(data?.items ?? []).map((d) => getDoctorSpecializationName(d)).filter(Boolean),
  ]),
).sort();

  // Client-side filter fallback if backend ignores query filters
  const filteredDoctors = (data?.items ?? []).filter((doc) => {
  const docSpec = getDoctorSpecializationName(doc);
  const docDept = getDoctorDepartmentName(doc);

  if (specFilter && docSpec.toLowerCase() !== specFilter.toLowerCase()) {
    return false;
  }
  if (debouncedSearch.trim()) {
    const needle = debouncedSearch.trim().toLowerCase();
    const haystack = [
      doc.name,
      doc.full_name,
      doc.user?.name,
      docSpec,
      docDept,
      doc.doctor_number,
      doc.license_number,
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();
    if (!haystack.includes(needle)) return false;
  }
  return true;
});

  const getCardLinks = (doctorId: number) => {
    if (isPortal) {
      return {
        actionLabel: 'Book Appointment',
        actionHref: `/portal/appointments/book?doctor_id=${doctorId}`,
      };
    }
    if (isAdmin) {
      return {
        actionLabel: 'Manage Schedule',
        actionHref: `/admin/doctors/${doctorId}/schedule`,
        secondaryLabel: 'Book',
        secondaryHref: `/reception/appointments/book?doctor_id=${doctorId}`,
      };
    }
    return {
      actionLabel: 'Book Appointment',
      actionHref: `/reception/appointments/book?doctor_id=${doctorId}`,
    };
  };

  return (
    <div>
      <PageHeader
        eyebrow={isPortal ? 'Patient Portal · Specialists' : 'Clinical Directory'}
        title="Doctors & Specialists"
        subtitle="Browse active hospital specialists by department, view consultation fees, weekly hours, and next available appointment slots."
        actions={
          (searchInput || specFilter) && (
            <Button variant="secondary" size="sm" onClick={resetFilters}>
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Filters
            </Button>
          )
        }
      />

      {/* Search & Specialization Filter Bar */}
      <div className="mb-6 space-y-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-[#1E323D] dark:bg-[#111E26]">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <div className="relative md:col-span-2">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => {
                setSearchInput(e.target.value);
                updateParam('q', e.target.value);
              }}
              placeholder="Search doctor by name, specialization, or department..."
              aria-label="Search doctors"
              className="block w-full rounded-lg border border-slate-300 bg-slate-50 py-2 pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-500 focus:bg-white focus:outline-none dark:border-[#1E323D] dark:bg-[#0D181F] dark:text-slate-100"
            />
          </div>

          <div className="relative">
            <Stethoscope className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <select
              aria-label="Filter by specialization"
              value={specFilter}
              onChange={(e) => updateParam('specialization', e.target.value)}
              className="block w-full rounded-lg border border-slate-300 bg-slate-50 py-2 pl-10 pr-3.5 text-sm text-slate-900 focus:border-teal-500 focus:outline-none dark:border-[#1E323D] dark:bg-[#0D181F] dark:text-slate-100"
            >
              <option value="">All Specializations</option>
              {availableSpecializations.map((spec) => (
                <option key={spec} value={spec}>
                  {spec}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Quick Specialization Filter Chips */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          <button
            type="button"
            onClick={() => updateParam('specialization', '')}
            className={`rounded-full px-3 py-1 text-xs font-medium transition ${
              specFilter === ''
                ? 'bg-teal-600 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-[#0D181F] dark:text-slate-400 dark:hover:bg-[#192C38]'
            }`}
          >
            All
          </button>
          {availableSpecializations.map((spec) => (
            <button
              key={spec}
              type="button"
              onClick={() => updateParam('specialization', specFilter === spec ? '' : spec)}
              className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                specFilter === spec
                  ? 'bg-teal-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-[#0D181F] dark:text-slate-400 dark:hover:bg-[#192C38]'
              }`}
            >
              {spec}
            </button>
          ))}
        </div>
      </div>

      {/* Directory Grid */}
      {isLoading ? (
        <LoadingState message="Loading doctor directory..." />
      ) : isError ? (
        <ErrorState
          title="Failed to load doctor directory"
          error={error}
          onRetry={() => void refetch()}
        />
      ) : !data || filteredDoctors.length === 0 ? (
        <EmptyState
          title="No doctors found"
          description="No active specialists match your current search or specialization filter."
          action={
            (searchInput || specFilter) && (
              <Button variant="secondary" onClick={resetFilters}>
                Clear Filters
              </Button>
            )
          }
        />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {filteredDoctors.map((doctor) => {
              const links = getCardLinks(doctor.id);
              return (
                <DoctorCard
                  key={doctor.id}
                  doctor={doctor}
                  currency={settings?.currency ?? 'PKR'}
                  actionLabel={links.actionLabel}
                  actionHref={links.actionHref}
                  secondaryLabel={links.secondaryLabel}
                  secondaryHref={links.secondaryHref}
                />
              );
            })}
          </div>

          {!specFilter && !debouncedSearch && (
            <div className="mt-6 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-[#1E323D] dark:bg-[#111E26]">
              <Pagination meta={data.meta} onPageChange={(p) => updateParam('page', String(p))} />
            </div>
          )}
        </>
      )}
    </div>
  );
}