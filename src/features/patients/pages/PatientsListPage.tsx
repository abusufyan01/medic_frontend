import { useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Edit2, Eye, Phone, RotateCcw, Search, UserPlus } from 'lucide-react';
import { fetchPatients, getPatientDisplayName } from '@/api/patients';
import { BLOOD_GROUPS } from '@/features/patients/schemas/patientSchema';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { LoadingState } from '@/components/ui/LoadingState';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { Pagination } from '@/components/ui/Pagination';
import { Can } from '@/features/auth/components/Can';
import { useDebounce } from '@/hooks/useDebounce';

export function PatientsListPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();

  // Support both /reception/patients and /admin/patients seamlessly
  const basePath = location.pathname.startsWith('/admin') ? '/admin/patients' : '/reception/patients';

  const page = Number(searchParams.get('page') ?? '1');
  const qParam = searchParams.get('q') ?? '';
  const genderFilter = searchParams.get('gender') ?? '';
  const bloodFilter = searchParams.get('blood_group') ?? '';
  const portalFilter = searchParams.get('has_portal') ?? '';

  const [searchInput, setSearchInput] = useState(qParam);
  const debouncedSearch = useDebounce(searchInput, 350);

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

  const hasActiveClientFilter = Boolean(genderFilter || bloodFilter || portalFilter);

const { data, isLoading, isError, error, refetch } = useQuery({
  queryKey: [
    'patients',
    {
      page: hasActiveClientFilter ? 1 : page,
      q: debouncedSearch,
      hasActiveClientFilter,
    },
  ],
  queryFn: () =>
    fetchPatients({
      page: hasActiveClientFilter ? 1 : page,
      per_page: hasActiveClientFilter ? 100 : 15,
      q: debouncedSearch,
    }),
});

const filteredPatients = (data?.items ?? []).filter((patient) => {
  if (genderFilter && patient.gender?.toLowerCase() !== genderFilter.toLowerCase()) {
    return false;
  }
  if (bloodFilter && (patient.blood_group ?? '') !== bloodFilter) {
    return false;
  }
  if (portalFilter === '1' && !patient.user_id) {
    return false;
  }
  if (portalFilter === '0' && Boolean(patient.user_id)) {
    return false;
  }
  return true;
});

  return (
    <div>
      <PageHeader
        eyebrow="Patient Directory"
        title="Patients"
        subtitle="Search registered patients by patient number, name, phone, or national ID."
        actions={
          <div className="flex items-center gap-2">
            {(searchInput || genderFilter || bloodFilter || portalFilter) && (
              <Button variant="secondary" size="sm" onClick={resetFilters}>
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </Button>
            )}
            <Can permission="patients.create">
              <Link to={`${basePath}/new`}>
                <Button>
                  <UserPlus className="h-4 w-4" />
                  Register Patient
                </Button>
              </Link>
            </Can>
          </div>
        }
      />

      {/* Search & Filter Toolbar */}
      <div className="mb-5 grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-5 dark:border-[#1E323D] dark:bg-[#111E26]">
        <div className="relative lg:col-span-2">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={searchInput}
            onChange={(e) => {
              setSearchInput(e.target.value);
              updateParam('q', e.target.value);
            }}
            placeholder="Search P-2026-..., name, phone, or CNIC..."
            aria-label="Search patients"
            className="block w-full rounded-lg border border-slate-300 bg-slate-50 py-2 pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-500 focus:bg-white focus:outline-none dark:border-[#1E323D] dark:bg-[#0D181F] dark:text-slate-100"
          />
        </div>

        <select
          aria-label="Filter by gender"
          value={genderFilter}
          onChange={(e) => updateParam('gender', e.target.value)}
          className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-teal-500 focus:outline-none dark:border-[#1E323D] dark:bg-[#0D181F] dark:text-slate-100"
        >
          <option value="">All Genders</option>
          <option value="male">Male</option>
          <option value="female">Female</option>
          <option value="other">Other</option>
        </select>

        <select
          aria-label="Filter by blood group"
          value={bloodFilter}
          onChange={(e) => updateParam('blood_group', e.target.value)}
          className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-teal-500 focus:outline-none dark:border-[#1E323D] dark:bg-[#0D181F] dark:text-slate-100"
        >
          <option value="">All Blood Groups</option>
          {BLOOD_GROUPS.map((bg) => (
            <option key={bg} value={bg}>
              {bg}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by portal status"
          value={portalFilter}
          onChange={(e) => updateParam('has_portal', e.target.value)}
          className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-teal-500 focus:outline-none dark:border-[#1E323D] dark:bg-[#0D181F] dark:text-slate-100"
        >
          <option value="">All Portal Status</option>
          <option value="1">Portal Linked</option>
          <option value="0">Unlinked</option>
        </select>
      </div>

      {/* Directory Table */}
      {isLoading ? (
        <LoadingState message="Searching patient records..." />
      ) : isError ? (
        <ErrorState title="Failed to load patients" error={error} onRetry={() => void refetch()} />
      ) : !data || filteredPatients.length === 0 ? (
        <EmptyState
          title="No patients found"
          description="No patient records match your search query or filters. You can register a new patient."
          action={
            <Can permission="patients.create">
              <Link to={`${basePath}/new`}>
                <Button>
                  <UserPlus className="h-4 w-4" />
                  Register New Patient
                </Button>
              </Link>
            </Can>
          }
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-[#1E323D] dark:bg-[#111E26]">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm dark:divide-[#1E323D]">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:bg-[#0D181F] dark:text-slate-400">
                <tr>
                  <th className="px-5 py-3.5">Patient No.</th>
                  <th className="px-5 py-3.5">Patient Name</th>
                  <th className="px-5 py-3.5">Demographics</th>
                  <th className="px-5 py-3.5">Contact</th>
                  <th className="px-5 py-3.5">Portal Access</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-[#1E323D]">
                {filteredPatients.map((patient) => (
                  <tr
                    key={patient.id}
                    className="transition hover:bg-slate-50/70 dark:hover:bg-[#15242D]"
                  >
                    <td className="whitespace-nowrap px-5 py-3.5 font-mono text-xs font-bold">
                      <Link
                        to={`${basePath}/${patient.id}`}
                        className="text-teal-600 hover:underline dark:text-teal-400"
                      >
                        {patient.patient_number}
                      </Link>
                    </td>
                    <td className="px-5 py-3.5">
                      <Link
                        to={`${basePath}/${patient.id}`}
                        className="font-semibold text-slate-900 hover:text-teal-600 dark:text-white dark:hover:text-teal-400"
                      >
                        {getPatientDisplayName(patient)}
                      </Link>
                      {patient.national_id && (
                        <p className="font-mono text-xs text-slate-500 dark:text-slate-400">
                          ID: {patient.national_id}
                        </p>
                      )}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2">
                        <span className="capitalize text-slate-700 dark:text-slate-300">
                          {patient.gender}
                        </span>
                        {patient.blood_group && (
                          <Badge tone="rose">{patient.blood_group}</Badge>
                        )}
                      </div>
                      <p className="font-mono text-xs text-slate-500 dark:text-slate-400">
                        DOB: {patient.date_of_birth?.slice(0, 10)}
                      </p>
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="inline-flex items-center gap-1.5 font-mono text-xs text-slate-800 dark:text-slate-200">
                        <Phone className="h-3.5 w-3.5 text-slate-400" />
                        {patient.phone}
                      </p>
                      {patient.email && (
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {patient.email}
                        </p>
                      )}
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge tone={patient.user_id ? 'emerald' : 'neutral'}>
                        {patient.user_id ? 'Portal Linked' : 'Walk-in Only'}
                      </Badge>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center justify-end gap-2">
                        <Link
                          to={`${basePath}/${patient.id}`}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-[#1E323D] dark:bg-[#13222B] dark:text-slate-200 dark:hover:bg-[#192C38]"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          Profile
                        </Link>
                        <Can permission="patients.update">
                          <Link
                            to={`${basePath}/${patient.id}/edit`}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-[#1E323D] dark:bg-[#13222B] dark:text-slate-200 dark:hover:bg-[#192C38]"
                          >
                            <Edit2 className="h-3.5 w-3.5" />
                            Edit
                          </Link>
                        </Can>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {!hasActiveClientFilter && (
  <Pagination meta={data.meta} onPageChange={(p) => updateParam('page', String(p))} />
)}
        </div>
      )}
    </div>
  );
}