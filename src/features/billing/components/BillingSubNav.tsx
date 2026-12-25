import { NavLink, useLocation } from 'react-router-dom';
import { FileText, Receipt, RotateCcw, Tag } from 'lucide-react';

export function BillingSubNav() {
  const location = useLocation();
  const isAdmin = location.pathname.startsWith('/admin');
  const isReception = location.pathname.startsWith('/reception');

  if (isReception) return null;

  const base = isAdmin ? '/admin/billing' : '/finance';
  const links = [
    { to: `${base}/invoices`, label: 'Invoices', icon: FileText },
    { to: `${base}/price-list`, label: 'Price List', icon: Tag },
    { to: `${base}/refunds`, label: 'Refunds', icon: RotateCcw },
    { to: `${base}/expenses`, label: 'Expenses', icon: Receipt },
  ];

  return (
    <div className="mb-6 flex flex-wrap gap-2 border-b border-slate-200 pb-3 dark:border-[#1E323D]">
      {links.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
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