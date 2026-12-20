import {
  BedDouble,
  Calendar,
  Clock,
  Receipt,
  UserCheck,
  Users,
} from 'lucide-react';
import {
  DashboardShell,
  type DashboardMetricItem,
  type QuickActionItem,
} from '@/features/dashboard/components/DashboardShell';

const RECEPTION_METRICS: DashboardMetricItem[] = [
  { label: "Today's Appointments", value: '—', tag: 'TODAY', icon: Calendar, accent: 'teal' },
  { label: 'Checked-In Queue', value: '—', tag: 'WAITING', icon: UserCheck, accent: 'amber' },
  { label: 'Pending Check-Ins', value: '—', tag: 'UPCOMING', icon: Clock, accent: 'sky' },
  { label: 'Available Beds', value: '—', tag: 'WARDS', icon: BedDouble, accent: 'emerald' },
  { label: 'Open Counter Bills', value: '—', tag: 'BILLING', icon: Receipt, accent: 'indigo' },
];

const RECEPTION_ACTIONS: QuickActionItem[] = [
  {
    label: 'Patient Directory',
    description: 'Register new patients, verify duplicates, or link portal access.',
    to: '/reception/patients',
    icon: Users,
  },
  {
    label: 'Appointment Desk',
    description: 'Book outpatient slots, check in arrivals, or reschedule visits.',
    to: '/reception/appointments',
    icon: Calendar,
  },
  {
    label: 'Admissions & Beds',
    description: 'Admit inpatients, assign ward beds, and process discharges.',
    to: '/reception/admissions',
    icon: BedDouble,
  },
];

export function ReceptionDashboardPage() {
  return (
    <DashboardShell
      eyebrow="Reception Desk"
      subtitle="Manage front-desk patient registrations, outpatient check-ins, and bed allocations."
      metrics={RECEPTION_METRICS}
      quickActions={RECEPTION_ACTIONS}
    />
  );
}