import {
  BedDouble,
  Calendar,
  CalendarClock,
  Pill,
  Stethoscope,
  UserCheck,
} from 'lucide-react';
import {
  DashboardShell,
  type DashboardMetricItem,
  type QuickActionItem,
} from '@/features/dashboard/components/DashboardShell';

const DOCTOR_METRICS: DashboardMetricItem[] = [
  { label: 'My Appointments Today', value: '—', tag: 'TODAY', icon: Calendar, accent: 'teal' },
  { label: 'Patients Checked In', value: '—', tag: 'READY', icon: UserCheck, accent: 'amber' },
  { label: 'Consultations Completed', value: '—', tag: 'TODAY', icon: Stethoscope, accent: 'emerald' },
  { label: 'My Admitted Patients', value: '—', tag: 'INPATIENT', icon: BedDouble, accent: 'sky' },
];

const DOCTOR_ACTIONS: QuickActionItem[] = [
  {
    label: 'My Appointment Queue',
    description: 'Start consultations, record SOAP notes, and complete visits.',
    to: '/doctor/appointments',
    icon: Calendar,
  },
  {
    label: 'Prescriptions',
    description: 'Review issued medication orders and print clinical prescriptions.',
    to: '/doctor/prescriptions',
    icon: Pill,
  },
  {
    label: 'Availability & Leave',
    description: 'Update weekly clinic shifts and request leave dates.',
    to: '/doctor/availability',
    icon: CalendarClock,
  },
];

export function DoctorDashboardPage() {
  return (
    <DashboardShell
      eyebrow="Clinical Workspace"
      subtitle="Review today's patient queue, active inpatient rounds, and consultation schedules."
      metrics={DOCTOR_METRICS}
      quickActions={DOCTOR_ACTIONS}
    />
  );
}