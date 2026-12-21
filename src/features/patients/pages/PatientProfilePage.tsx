import { useState } from 'react';
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft,
  BedDouble,
  Calendar,
  CreditCard,
  FileText,
  Pill,
  type LucideIcon,
} from 'lucide-react';
import {
  deactivatePatient,
  fetchPatient,
  fetchPatientTabItems,
  getPatientDisplayName,
  type PatientAdmissionItem,
  type PatientAppointmentItem,
  type PatientInvoiceItem,
  type PatientMedicalHistoryItem,
  type PatientPrescriptionItem,
  type PatientTabKey,
} from '@/api/patients';
import { NormalizedApiError } from '@/api/client';
import { LoadingState } from '@/components/ui/LoadingState';
import { ErrorState } from '@/components/ui/ErrorState';
import { EmptyState } from '@/components/ui/EmptyState';
import { Badge } from '@/components/ui/Badge';
import { PatientProfileHeader } from '@/features/patients/components/PatientProfileHeader';
import { DeactivatePatientModal } from '@/features/patients/components/DeactivatePatientModal';
import { useToast } from '@/app/toast/toastStore';

const TABS: Array<{ key: PatientTabKey; label: string; icon: LucideIcon }> = [
  { key: 'appointments', label: 'Appointments', icon: Calendar },
  { key: 'admissions', label: 'Admissions', icon: BedDouble },
  { key: 'invoices', label: 'Invoices', icon: CreditCard },
  { key: 'prescriptions', label: 'Prescriptions', icon: Pill },
  { key: 'history', label: 'Medical History', icon: FileText },
];

export function PatientProfilePage() {
  const { id } = useParams<{ id: string }>();
  const patientId = Number(id);
  const location = useLocation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const [searchParams, setSearchParams] = useSearchParams();
  const rawTab = searchParams.get('tab') as PatientTabKey | null;
  const activeTab: PatientTabKey =
    rawTab && TABS.some((t) => t.key === rawTab) ? rawTab : 'appointments';

  const basePath = location.pathname.startsWith('/admin')
    ? '/admin/patients'
    : '/reception/patients';

  const [deactivateOpen, setDeactivateOpen] = useState(false);

  const {
    data: patient,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ['patients', patientId],
    queryFn: () => fetchPatient(patientId),
    enabled: Number.isFinite(patientId) && patientId > 0,
  });

  const tabQuery = useQuery({
    queryKey: ['patients', patientId, 'tab', activeTab],
    queryFn: () => fetchPatientTabItems<Record<string, unknown>>(patientId, activeTab),
    enabled: Number.isFinite(patientId) && patientId > 0 && Boolean(patient),
  });

  const deactivateMutation = useMutation({
    mutationFn: () => deactivatePatient(patientId),
    onSuccess: () => {
      setDeactivateOpen(false);
      toast({
        variant: 'success',
        title: 'Patient deactivated',
        description: `${patient ? getPatientDisplayName(patient) : 'Patient'} has been deactivated.`,
      });
      void queryClient.invalidateQueries({ queryKey: ['patients'] });
      navigate(basePath);
    },
    onError: (err) => {
      toast({
        variant: 'error',
        title: 'Deactivation failed',
        description: err instanceof NormalizedApiError ? err.message : 'Unable to deactivate patient.',
      });
    },
  });

  const selectTab = (tab: PatientTabKey) => {
    const next = new URLSearchParams(searchParams);
    next.set('tab', tab);
    setSearchParams(next);
  };

  if (isLoading) return <LoadingState message="Loading patient profile..." />;
  if (isError || !patient) {
    return (
      <ErrorState
        title="Unable to load patient profile"
        error={error}
        onRetry={() => void refetch()}
      />
    );
  }

  const items = tabQuery.data ?? [];

  return (
    <div className="space-y-6">
      {/* Back Breadcrumb Link */}
      <div>
        <Link
          to={basePath}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 transition hover:text-teal-600 dark:text-slate-400 dark:hover:text-teal-400"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Patient Directory
        </Link>
      </div>

      {/* Patient Profile Header */}
      <PatientProfileHeader
        patient={patient}
        editHref={`${basePath}/${patient.id}/edit`}
        onOpenDeactivate={() => setDeactivateOpen(true)}
      />

      {/* Profile Tabs Bar */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm dark:border-[#1E323D] dark:bg-[#111E26]">
        <div
          role="tablist"
          aria-label="Patient clinical and billing sections"
          className="flex overflow-x-auto border-b border-slate-200 px-2 pt-2 dark:border-[#1E323D]"
        >
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isSelected = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => selectTab(tab.key)}
                className={`inline-flex shrink-0 items-center gap-2 border-b-2 px-4 py-3 text-xs font-semibold transition ${
                  isSelected
                    ? 'border-teal-500 text-teal-600 dark:text-teal-400'
                    : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Active Tab Content */}
        <div className="p-6">
          {tabQuery.isLoading ? (
            <LoadingState message={`Loading ${activeTab}...`} />
          ) : tabQuery.isError ? (
            <ErrorState
              title={`Failed to load ${activeTab}`}
              error={tabQuery.error}
              onRetry={() => void tabQuery.refetch()}
            />
          ) : items.length === 0 ? (
            <EmptyStateByTab tab={activeTab} patientName={getPatientDisplayName(patient)} />
          ) : (
            <TabRecordsTable tab={activeTab} items={items} />
          )}
        </div>
      </div>

      {/* Admin Deactivate Confirmation Dialog */}
      <DeactivatePatientModal
        patient={deactivateOpen ? patient : null}
        isSubmitting={deactivateMutation.isPending}
        onClose={() => setDeactivateOpen(false)}
        onConfirm={() => deactivateMutation.mutate()}
      />
    </div>
  );
}

function EmptyStateByTab({ tab, patientName }: { tab: PatientTabKey; patientName: string }) {
  const copy: Record<PatientTabKey, { title: string; description: string }> = {
    appointments: {
      title: 'No appointments found',
      description: `${patientName} has no scheduled or past outpatient appointments yet.`,
    },
    admissions: {
      title: 'No inpatient admissions',
      description: `${patientName} has no active or historical ward admissions on record.`,
    },
    invoices: {
      title: 'No invoices issued',
      description: `No hospital bills or counter receipts have been generated for ${patientName}.`,
    },
    prescriptions: {
      title: 'No prescriptions recorded',
      description: `No medication orders have been issued for ${patientName} yet.`,
    },
    history: {
      title: 'No medical history entries',
      description: `No clinical consultation notes, vitals, or diagnoses have been logged for ${patientName}.`,
    },
  };

  return <EmptyState title={copy[tab].title} description={copy[tab].description} />;
}

function TabRecordsTable({
  tab,
  items,
}: {
  tab: PatientTabKey;
  items: Array<Record<string, unknown>>;
}) {
  if (tab === 'appointments') {
    const rows = items as unknown as PatientAppointmentItem[];
    return (
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 text-left text-sm dark:divide-[#1E323D]">
          <thead className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            <tr>
              <th className="pb-3 pr-4">Ref #</th>
              <th className="pb-3 pr-4">Doctor</th>
              <th className="pb-3 pr-4">Date &amp; Time</th>
              <th className="pb-3 pr-4">Status</th>
              <th className="pb-3">Reason</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-[#1E323D]">
            {rows.map((a) => (
              <tr key={a.id}>
                <td className="py-3 pr-4 font-mono text-xs font-semibold text-teal-600 dark:text-teal-400">
                  {a.appointment_number ?? `#${a.id}`}
                </td>
                <td className="py-3 pr-4 text-slate-900 dark:text-white">
                  {a.doctor?.name ?? 'Assigned Doctor'}
                </td>
                <td className="py-3 pr-4 font-mono text-xs text-slate-600 dark:text-slate-300">
                  {a.scheduled_at ?? `${a.appointment_date ?? ''} ${a.start_time ?? ''}`.trim()}
                </td>
                <td className="py-3 pr-4">
                  <Badge tone="sky">{a.status}</Badge>
                </td>
                <td className="py-3 text-xs text-slate-500 dark:text-slate-400">
                  {a.reason ?? '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  if (tab === 'admissions') {
    const rows = items as unknown as PatientAdmissionItem[];
    return (
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 text-left text-sm dark:divide-[#1E323D]">
          <thead className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            <tr>
              <th className="pb-3 pr-4">Admission #</th>
              <th className="pb-3 pr-4">Ward / Bed</th>
              <th className="pb-3 pr-4">Admitted</th>
              <th className="pb-3 pr-4">Status</th>
              <th className="pb-3">Diagnosis</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-[#1E323D]">
            {rows.map((adm) => (
              <tr key={adm.id}>
                <td className="py-3 pr-4 font-mono text-xs font-semibold text-teal-600 dark:text-teal-400">
                  {adm.admission_number ?? `#${adm.id}`}
                </td>
                <td className="py-3 pr-4 text-slate-900 dark:text-white">
                  {adm.ward?.name ?? 'Ward'} {adm.bed?.bed_number ? `· Bed ${adm.bed.bed_number}` : ''}
                </td>
                <td className="py-3 pr-4 font-mono text-xs text-slate-600 dark:text-slate-300">
                  {adm.admitted_at?.slice(0, 10) ?? '—'}
                </td>
                <td className="py-3 pr-4">
                  <Badge tone="emerald">{adm.status}</Badge>
                </td>
                <td className="py-3 text-xs text-slate-500 dark:text-slate-400">
                  {adm.diagnosis ?? '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  if (tab === 'invoices') {
    const rows = items as unknown as PatientInvoiceItem[];
    return (
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 text-left text-sm dark:divide-[#1E323D]">
          <thead className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            <tr>
              <th className="pb-3 pr-4">Invoice #</th>
              <th className="pb-3 pr-4">Total</th>
              <th className="pb-3 pr-4">Paid</th>
              <th className="pb-3 pr-4">Status</th>
              <th className="pb-3">Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-[#1E323D]">
            {rows.map((inv) => (
              <tr key={inv.id}>
                <td className="py-3 pr-4 font-mono text-xs font-semibold text-teal-600 dark:text-teal-400">
                  {inv.invoice_number}
                </td>
                <td className="py-3 pr-4 font-mono text-xs font-semibold text-slate-900 dark:text-white">
                  {inv.total_amount}
                </td>
                <td className="py-3 pr-4 font-mono text-xs text-slate-600 dark:text-slate-300">
                  {inv.paid_amount ?? '0.00'}
                </td>
                <td className="py-3 pr-4">
                  <Badge tone={inv.status === 'paid' ? 'emerald' : 'amber'}>{inv.status}</Badge>
                </td>
                <td className="py-3 font-mono text-xs text-slate-500 dark:text-slate-400">
                  {inv.created_at?.slice(0, 10) ?? '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  if (tab === 'prescriptions') {
    const rows = items as unknown as PatientPrescriptionItem[];
    return (
      <div className="space-y-3">
        {rows.map((rx) => (
          <div
            key={rx.id}
            className="rounded-lg border border-slate-200 p-4 dark:border-[#1E323D] dark:bg-[#0D181F]"
          >
            <div className="flex items-center justify-between text-xs">
              <span className="font-mono font-bold text-teal-600 dark:text-teal-400">
                {rx.prescription_number ?? `RX-${rx.id}`}
              </span>
              <span className="font-mono text-slate-500 dark:text-slate-400">
                {rx.created_at?.slice(0, 10) ?? '—'}
              </span>
            </div>
            <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-white">
              {rx.diagnosis ?? 'Outpatient Prescription'}
            </p>
            {rx.notes && (
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">{rx.notes}</p>
            )}
          </div>
        ))}
      </div>
    );
  }

  const historyRows = items as unknown as PatientMedicalHistoryItem[];
  return (
    <div className="space-y-3">
      {historyRows.map((entry) => (
        <div
          key={entry.id}
          className="rounded-lg border border-slate-200 p-4 dark:border-[#1E323D] dark:bg-[#0D181F]"
        >
          <div className="flex items-center justify-between text-xs">
            <Badge tone="indigo">{entry.record_type ?? 'Clinical Note'}</Badge>
            <span className="font-mono text-slate-500 dark:text-slate-400">
              {(entry.recorded_at ?? entry.created_at)?.slice(0, 10) ?? '—'}
            </span>
          </div>
          <p className="mt-1.5 text-sm font-semibold text-slate-900 dark:text-white">
            {entry.title ?? entry.diagnosis ?? 'Consultation Record'}
          </p>
          {entry.notes && (
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">{entry.notes}</p>
          )}
        </div>
      ))}
    </div>
  );
}