import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { format } from 'date-fns';
import { Bell, Clock, LogOut, Menu, Moon, Sun } from 'lucide-react';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useTheme } from '@/app/theme/themeStore';
import { ROLE_NAV_CONFIG } from '@/components/layout/navigation';
import type { Role } from '@/types/api';

interface TopbarProps {
  onOpenMobileMenu: () => void;
}

export function Topbar({ onOpenMobileMenu }: TopbarProps) {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const pathPrefix = location.pathname.split('/')[1];
  const prefixRoleMap: Record<string, Role> = {
    admin: 'admin',
    reception: 'receptionist',
    doctor: 'doctor',
    finance: 'accountant',
    portal: 'patient',
  };
  const activeRole: Role =
    prefixRoleMap[pathPrefix] ??
    (['admin', 'receptionist', 'doctor', 'accountant', 'patient'] as Role[]).find((r) =>
      user?.roles.includes(r),
    ) ??
    'patient';

  const workspaceLabel = ROLE_NAV_CONFIG[activeRole].workspaceLabel;

  const initials = (user?.name ?? 'U')
    .split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

    const firstRole = user?.roles?.[0];
  const rawRoleName =
    typeof firstRole === 'string'
      ? firstRole
      : (firstRole as { name?: string } | undefined)?.name ?? 'User';
  const primaryRoleLabel = rawRoleName.charAt(0).toUpperCase() + rawRoleName.slice(1);

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur-md sm:px-8 dark:border-[#182933] dark:bg-[#0B141A]/90">
      {/* Left: Mobile Menu Trigger + Workspace Eyebrow */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation"
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden dark:text-slate-300 dark:hover:bg-[#13222B]"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div>
          <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500">
            {workspaceLabel}
          </p>
          <p className="text-sm font-semibold text-slate-900 dark:text-white">MediCore HMS</p>
        </div>
      </div>

      {/* Right: Live Clock, Theme Toggle, System Status, Notifications, User Profile Chip, Sign Out */}
      <div className="flex items-center gap-2.5 sm:gap-3.5">
        {/* Live Date & Time */}
        <div
          aria-label="Current system time"
          className="hidden items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 font-mono text-xs text-slate-700 tabular-nums xl:flex dark:border-[#1E323D] dark:bg-[#111E26] dark:text-slate-300"
        >
          <Clock className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
          <span>{format(now, 'EEE, dd MMM · HH:mm:ss')}</span>
        </div>

        {/* Light / Dark Mode Toggle (Main Content Area) */}
        <button
          type="button"
          onClick={toggleTheme}
          aria-label="Toggle color theme"
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-100 dark:border-[#1E323D] dark:bg-[#13222B] dark:text-teal-300 dark:hover:bg-[#192C38]"
        >
          {theme === 'dark' ? (
            <>
              <Sun className="h-3.5 w-3.5 text-teal-400" />
              <span className="hidden sm:inline">Light mode</span>
            </>
          ) : (
            <>
              <Moon className="h-3.5 w-3.5 text-slate-600" />
              <span className="hidden sm:inline">Dark mode</span>
            </>
          )}
        </button>

        {/* System Status Pill */}
        <div className="hidden items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-600 md:flex dark:border-[#1E323D] dark:bg-[#111E26] dark:text-slate-300">
          <span className="h-2 w-2 rounded-full bg-emerald-400" />
          <span>System ready</span>
        </div>

        {/* Notifications Link */}
        <Link
          to="/notifications"
          aria-label="Notifications"
          className="relative rounded-lg border border-slate-200 bg-white p-2 text-slate-600 transition hover:bg-slate-50 dark:border-[#1E323D] dark:bg-[#13222B] dark:text-slate-300 dark:hover:bg-[#192C38]"
        >
          <Bell className="h-4 w-4" />
        </Link>

        {/* User Profile Pill */}
        <Link
          to="/profile"
          className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 transition hover:border-teal-500/40 dark:border-[#1E323D] dark:bg-[#13222B]"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-teal-600 text-xs font-bold text-white">
            {initials}
          </span>
          <div className="hidden text-left sm:block">
            <p className="max-w-[120px] truncate text-xs font-semibold text-slate-900 dark:text-white">
              {user?.name}
            </p>
            <p className="text-[10px] text-slate-500 dark:text-slate-400">{primaryRoleLabel}</p>
          </div>
        </Link>

        {/* Sign Out */}
        <button
          type="button"
          onClick={() => void logout()}
          className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-rose-500/10 hover:text-rose-600 dark:text-slate-300 dark:hover:text-rose-400"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span className="hidden md:inline">Sign out</span>
        </button>
      </div>
    </header>
  );
}