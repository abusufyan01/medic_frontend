import { NavLink } from 'react-router-dom';
import { Award, Building2, Stethoscope } from 'lucide-react';

const LINKS = [
  { to: '/admin/doctors', label: 'Doctor Roster', icon: Stethoscope, end: true },
  { to: '/admin/doctors/departments', label: 'Departments', icon: Building2, end: false },
  { to: '/admin/doctors/specializations', label: 'Specializations', icon: Award, end: false },
];

export function DoctorSubNav() {
  return (
    <div className="mb-6 flex flex-wrap gap-2 border-b border-slate-200 pb-3 dark:border-[#1E323D]">
      {LINKS.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              `inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                isActive
                  ? 'bg-teal-600 text-white shadow-sm'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-[#1E323D] dark:bg-[#111E26] dark:text-slate-300 dark:hover:bg-[#162731]'
              }`
            }
          >
            <Icon className="h-3.5 w-3.5" />
            {item.label}
          </NavLink>
        );
      })}
    </div>
  );
}