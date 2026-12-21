import {
  Calendar,
  CalendarPlus,
  FileText,
  Pill,
  UserCheck,
  Receipt,
  Stethoscope,
} from 'lucide-react';
import {
  DashboardShell,
  type DashboardMetricItem,
  type QuickActionItem,
} from '@/features/dashboard/components/DashboardShell';

const PATIENT_METRICS: DashboardMetricItem[] = [
  { label: 'Upcoming Appointments', value: '—', tag: 'SCHEDULED', icon: Calendar, accent: 'teal' },
  { label: 'Active Prescriptions', value: '—', tag: 'CLINICAL', icon: Pill, accent: 'sky' },
  { label: 'Medical Records', value: '—', tag: 'HISTORY', icon: FileText, accent: 'indigo' },
  { label: 'Unpaid Bills', value: '—', tag: 'BILLING', icon: Receipt, accent: 'amber' },
];

const PATIENT_ACTIONS: QuickActionItem[] = [

  {
    label: 'Book an Appointment',
    description: 'Browse specialists, pick an available time slot, and confirm.',
    to: '/portal/book',
    icon: CalendarPlus,
  },
  {
    label: 'My Profile & Contacts',
    description: 'Review your hospital record and update phone, address, or emergency contact.',
    to: '/portal/profile',
    icon: UserCheck,
  },
  {
    label: 'Find Doctors',
    description: 'Search hospital doctors by specialization and consultation fee.',
    to: '/portal/doctors',
    icon: Stethoscope,
  },
  {
    label: 'Bills & Receipts',
    description: 'View itemized hospital invoices and download payment receipts.',
    to: '/portal/bills',
    icon: Receipt,
  },
];

export function PatientDashboardPage() {
  return (
    <DashboardShell
      eyebrow="Patient Portal"
      subtitle="View your upcoming appointments, digital prescriptions, clinical records, and bills."
      metrics={PATIENT_METRICS}
      quickActions={PATIENT_ACTIONS}
    />
  );
}