import React from 'react';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import { ArrowUpRight, Calendar, type LucideIcon } from 'lucide-react';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { KpiCard, type KpiAccent } from '@/features/dashboard/components/KpiCard';

export interface DashboardMetricItem {
  label: string;
  value: string | number;
  tag?: string;
  subtitle?: string;
  icon: LucideIcon;
  accent?: KpiAccent;
}

export interface QuickActionItem {
  label: string;
  description: string;
  to: string;
  icon: LucideIcon;
}

interface DashboardShellProps {
  eyebrow: string;
  subtitle: string;
  metrics: DashboardMetricItem[];
  quickActions: QuickActionItem[];
  children?: React.ReactNode;
}

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

export function DashboardShell({
  eyebrow,
  subtitle,
  metrics,
  quickActions,
  children,
}: DashboardShellProps) {
  const { user } = useAuth();
  const firstName = user?.name?.split(' ')[0] ?? 'User';
  const todayLabel = format(new Date(), 'EEEE, d MMMM');

  return (
    <div className="space-y-6">
      {/* Greeting Header + Date Pill */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-teal-600 dark:text-teal-400">
            {eyebrow}
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
            {getGreeting()}, {firstName}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{subtitle}</p>
        </div>

        <div className="inline-flex items-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 shadow-sm sm:self-auto dark:border-[#1E323D] dark:bg-[#111E26] dark:text-slate-300">
          <Calendar className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
          <span>{todayLabel}</span>
        </div>
      </div>

      {/* KPI Metric Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5">
        {metrics.map((m) => (
          <KpiCard
            key={m.label}
            label={m.label}
            value={m.value}
            tag={m.tag}
            subtitle={m.subtitle}
            icon={m.icon}
            accent={m.accent}
          />
        ))}
      </div>

      {/* Optional Role-Specific Panels */}
      {children}

      {/* Quick Actions Grid */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-[#1E323D] dark:bg-[#111E26]">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Quick Workspace Actions
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Jump directly to frequently used operational workflows
            </p>
          </div>
          <span className="text-xs font-medium text-teal-600 dark:text-teal-400">Shortcuts</span>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {quickActions.map((action) => {
            const Icon = action.icon;
            return (
              <Link
                key={action.to}
                to={action.to}
                className="group flex items-start justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-4 transition hover:border-teal-500/40 hover:bg-teal-500/5 dark:border-[#1E323D] dark:bg-[#0D181F] dark:hover:border-teal-500/40 dark:hover:bg-[#15242D]"
              >
                <div className="flex items-start gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-teal-500/15 text-teal-600 dark:text-teal-400">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900 group-hover:text-teal-600 dark:text-white dark:group-hover:text-teal-300">
                      {action.label}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      {action.description}
                    </p>
                  </div>
                </div>
                <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-400 transition group-hover:text-teal-500" />
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}