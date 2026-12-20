import {
  Activity,
  BarChart3,
  BedDouble,
  Calendar,
  CreditCard,
  History,
  Settings,
  Stethoscope,
  UserCog,
  Users,
  Wallet,
} from 'lucide-react';
import {
  DashboardShell,
  type DashboardMetricItem,
  type QuickActionItem,
} from '@/features/dashboard/components/DashboardShell';

const ADMIN_METRICS: DashboardMetricItem[] = [
  { label: 'Total Patients', value: '—', tag: 'CURRENT', icon: Users, accent: 'teal' },
  { label: 'Doctors', value: '—', tag: 'CURRENT', icon: Stethoscope, accent: 'sky' },
  { label: 'System Users', value: '—', tag: 'CURRENT', icon: UserCog, accent: 'indigo' },
  { label: 'Appointments Today', value: '—', tag: 'TODAY', icon: Calendar, accent: 'amber' },
  { label: 'Current Admissions', value: '—', tag: 'INPATIENT', icon: BedDouble, accent: 'emerald' },
  { label: 'Revenue Collected', value: '—', tag: 'TODAY', icon: Wallet, accent: 'sky' },
  { label: 'Outstanding Dues', value: '—', tag: 'OPEN', icon: CreditCard, accent: 'rose' },
];

const ADMIN_ACTIONS: QuickActionItem[] = [
  {
    label: 'Manage System Users',
    description: 'Create staff accounts, assign roles, and control access.',
    to: '/admin/users',
    icon: UserCog,
  },
  {
    label: 'Hospital Settings',
    description: 'Configure currency, slot hold minutes, and approval limits.',
    to: '/admin/settings',
    icon: Settings,
  },
  {
    label: 'Audit Log Trail',
    description: 'Inspect authentication, clinical access, and billing events.',
    to: '/admin/audit-logs',
    icon: History,
  },
];

export function AdminDashboardPage() {
  return (
    <DashboardShell
      eyebrow="Clinical Overview"
      subtitle="A clear view of today's hospital activity, inpatient occupancy, and operational priorities."
      metrics={ADMIN_METRICS}
      quickActions={ADMIN_ACTIONS}
    >
      {/* Operational Activity & Appointment Status Placeholders (Live data connected in Phase 4) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-7 dark:border-[#1E323D] dark:bg-[#111E26]">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-500/15 text-teal-600 dark:text-teal-400">
                <BarChart3 className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Operational Activity
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Key count-based metrics across hospital modules
                </p>
              </div>
            </div>
            <span className="text-xs text-slate-400 dark:text-slate-500">Phase 4 Live Feed</span>
          </div>

          <div className="mt-6 flex h-44 items-end justify-around gap-4 rounded-lg border border-dashed border-slate-200 bg-slate-50/60 p-5 dark:border-[#1E323D] dark:bg-[#0D181F]">
            {[
              { label: 'Patients', height: 'h-24', color: 'bg-teal-500/70' },
              { label: 'Doctors', height: 'h-16', color: 'bg-sky-500/70' },
              { label: 'Users', height: 'h-32', color: 'bg-indigo-500/70' },
              { label: 'Appts Today', height: 'h-10', color: 'bg-amber-500/70' },
              { label: 'Admitted', height: 'h-14', color: 'bg-emerald-500/70' },
            ].map((bar) => (
              <div key={bar.label} className="flex flex-col items-center gap-2">
                <div className="flex h-32 w-10 items-end rounded-md bg-slate-200/70 p-1 dark:bg-[#162630]">
                  <div className={`w-full rounded ${bar.height} ${bar.color}`} />
                </div>
                <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  {bar.label}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-5 dark:border-[#1E323D] dark:bg-[#111E26]">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-500/15 text-indigo-600 dark:text-indigo-400">
                <Activity className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Appointment Status
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Current schedule distribution
                </p>
              </div>
            </div>
            <span className="text-xs text-slate-400 dark:text-slate-500">Live view</span>
          </div>

          <div className="mt-6 flex h-44 items-center justify-between rounded-lg border border-dashed border-slate-200 bg-slate-50/60 px-6 dark:border-[#1E323D] dark:bg-[#0D181F]">
            <div className="flex h-28 w-28 items-center justify-center rounded-full border-[10px] border-teal-500/60 text-center">
              <div>
                <p className="font-mono text-lg font-bold text-slate-900 dark:text-white">—</p>
                <p className="text-[10px] text-slate-500 dark:text-slate-400">appointments</p>
              </div>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                <span className="h-2.5 w-2.5 rounded-full bg-teal-400" />
                <span>Confirmed</span>
              </div>
              <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                <span>Pending Hold</span>
              </div>
              <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                <span>Completed</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}