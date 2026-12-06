import { NavLink, useLocation } from 'react-router-dom';
import { Activity, ChevronRight, Menu, ShieldCheck, X } from 'lucide-react';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { ROLE_NAV_CONFIG } from '@/components/layout/navigation';
import type { Role } from '@/types/api';

interface SidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
}

export function Sidebar({
  mobileOpen,
  onCloseMobile,
  collapsed,
  onToggleCollapse,
}: SidebarProps) {
  const { user, hasPermission } = useAuth();
  const location = useLocation();
  const appName = import.meta.env.VITE_APP_NAME || 'MediCore HMS';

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

  const config = ROLE_NAV_CONFIG[activeRole];
  const visibleItems = config.items.filter(
    (item) => !item.permission || hasPermission(item.permission),
  );

  const renderSidebarInner = (isCollapsed: boolean) => (
    <div className="flex h-full flex-col justify-between border-r border-[#182933] bg-[#091318] px-3.5 py-5 text-slate-100">
      <div>
        {/* Brand Header + Hamburger Collapse Toggle */}
        <div
          className={`flex items-center ${
            isCollapsed ? 'justify-center' : 'justify-between px-1.5'
          }`}
        >
          {!isCollapsed && (
            <div className="flex items-center gap-3 overflow-hidden">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-500/20 text-teal-400 ring-1 ring-teal-500/30">
                <Activity className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-bold tracking-tight text-white">{appName}</p>
                <p className="truncate text-[11px] text-slate-400">Care Operations</p>
              </div>
            </div>
          )}

          {/* Desktop Hamburger Toggle */}
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="hidden rounded-lg p-2 text-slate-400 transition hover:bg-[#13222B] hover:text-white lg:inline-flex"
          >
            <Menu className="h-5 w-5" />
          </button>

          {/* Mobile Close Button */}
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-[#13222B] hover:text-white lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Workspace Section Title */}
        {!isCollapsed && (
          <div className="mt-8 px-2">
            <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500">
              Workspace
            </p>
          </div>
        )}

        {/* Navigation Links */}
        <nav
          aria-label="Sidebar Navigation"
          className={`${isCollapsed ? 'mt-8' : 'mt-3'} space-y-1`}
        >
          {visibleItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={onCloseMobile}
                title={isCollapsed ? item.label : undefined}
                className={({ isActive }) =>
                  `group flex items-center ${
                    isCollapsed ? 'justify-center px-2.5' : 'justify-between px-3'
                  } rounded-xl py-2.5 text-sm font-medium transition ${
                    isActive
                      ? 'border border-teal-500/30 bg-teal-500/15 text-teal-300'
                      : 'border border-transparent text-slate-400 hover:bg-[#111E26] hover:text-slate-100'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span className="flex items-center gap-3">
                      <Icon
                        className={`h-4 w-4 shrink-0 ${
                          isActive
                            ? 'text-teal-400'
                            : 'text-slate-500 group-hover:text-slate-300'
                        }`}
                      />
                      {!isCollapsed && <span className="truncate">{item.label}</span>}
                    </span>
                    {!isCollapsed && isActive && (
                      <ChevronRight className="h-3.5 w-3.5 shrink-0 text-teal-400" />
                    )}
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Bottom Security Card */}
      <div
        className={`mt-6 rounded-xl border border-[#182933] bg-[#0D181F] ${
          isCollapsed ? 'flex justify-center p-2.5' : 'p-3.5'
        }`}
      >
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-teal-500/10 text-teal-400">
            <ShieldCheck className="h-4 w-4" />
          </div>
          {!isCollapsed && (
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-slate-200">Secure workspace</p>
              <p className="truncate text-[11px] text-slate-400">Protected hospital access</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Collapsible Sidebar */}
      <aside
        className={`hidden shrink-0 transition-all duration-200 lg:block ${
          collapsed ? 'w-[76px]' : 'w-64'
        }`}
      >
        {renderSidebarInner(collapsed)}
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            onClick={onCloseMobile}
          />
          <aside className="relative z-10 w-64 max-w-xs">{renderSidebarInner(false)}</aside>
        </div>
      )}
    </>
  );
}