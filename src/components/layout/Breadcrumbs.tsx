import { Link, useLocation } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

const SEGMENT_LABELS: Record<string, string> = {
  admin: 'Admin',
  reception: 'Reception',
  doctor: 'Doctor',
  finance: 'Finance',
  portal: 'Patient Portal',
  patients: 'Patients',
  doctors: 'Doctors',
  appointments: 'Appointments',
  admissions: 'Admissions',
  wards: 'Wards & Beds',
  billing: 'Billing',
  invoices: 'Invoices',
  services: 'Price List',
  expenses: 'Expenses',
  reports: 'Reports',
  users: 'User Management',
  roles: 'Roles & Permissions',
  'audit-logs': 'Audit Logs',
  settings: 'Settings',
  prescriptions: 'Prescriptions',
  records: 'Medical Records',
  bills: 'Bills & Receipts',
  book: 'Book Appointment',
  availability: 'Availability',
  notifications: 'Notifications',
  profile: 'My Profile',
  new: 'New',
};

export function Breadcrumbs() {
  const location = useLocation();
  const segments = location.pathname.split('/').filter(Boolean);

  if (segments.length <= 1) return null;

  return (
    <nav aria-label="Breadcrumb" className="mb-3 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
      {segments.map((seg, index) => {
        const href = `/${segments.slice(0, index + 1).join('/')}`;
        const isLast = index === segments.length - 1;
        const label = SEGMENT_LABELS[seg] ?? (Number.isNaN(Number(seg)) ? seg : `#${seg}`);

        return (
          <span key={href} className="inline-flex items-center gap-1.5">
            {index > 0 && <ChevronRight className="h-3.5 w-3.5 text-slate-400 dark:text-slate-600" />}
            {isLast ? (
              <span className="font-medium text-slate-900 dark:text-slate-200">{label}</span>
            ) : (
              <Link
                to={href}
                className="hover:text-teal-600 dark:hover:text-teal-400"
              >
                {label}
              </Link>
            )}
          </span>
        );
      })}
    </nav>
  );
}