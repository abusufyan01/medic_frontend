import type { LucideIcon } from 'lucide-react';

export type KpiAccent = 'teal' | 'sky' | 'indigo' | 'amber' | 'emerald' | 'rose';

interface KpiCardProps {
  label: string;
  value: string | number;
  tag?: string;
  subtitle?: string;
  icon: LucideIcon;
  accent?: KpiAccent;
}

const ACCENT_STYLES: Record<
  KpiAccent,
  { iconBox: string; glowBlob: string }
> = {
  teal: {
    iconBox: 'bg-teal-500/15 text-teal-600 ring-teal-500/25 dark:text-teal-400',
    glowBlob: 'bg-teal-500/10',
  },
  sky: {
    iconBox: 'bg-sky-500/15 text-sky-600 ring-sky-500/25 dark:text-sky-400',
    glowBlob: 'bg-sky-500/10',
  },
  indigo: {
    iconBox: 'bg-indigo-500/15 text-indigo-600 ring-indigo-500/25 dark:text-indigo-400',
    glowBlob: 'bg-indigo-500/10',
  },
  amber: {
    iconBox: 'bg-amber-500/15 text-amber-600 ring-amber-500/25 dark:text-amber-400',
    glowBlob: 'bg-amber-500/10',
  },
  emerald: {
    iconBox: 'bg-emerald-500/15 text-emerald-600 ring-emerald-500/25 dark:text-emerald-400',
    glowBlob: 'bg-emerald-500/10',
  },
  rose: {
    iconBox: 'bg-rose-500/15 text-rose-600 ring-rose-500/25 dark:text-rose-400',
    glowBlob: 'bg-rose-500/10',
  },
};

export function KpiCard({
  label,
  value,
  tag = 'CURRENT',
  subtitle,
  icon: Icon,
  accent = 'teal',
}: KpiCardProps) {
  const styles = ACCENT_STYLES[accent];

  return (
    <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-teal-500/30 dark:border-[#1E323D] dark:bg-[#111E26]">
      {/* Subtle corner accent circle */}
      <div
        className={`pointer-events-none absolute -bottom-7 -right-7 h-24 w-24 rounded-full ${styles.glowBlob}`}
      />

      <div className="flex items-center justify-between">
        <div
          className={`flex h-9 w-9 items-center justify-center rounded-lg ring-1 ring-inset ${styles.iconBox}`}
        >
          <Icon className="h-4 w-4" />
        </div>
        <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500">
          {tag}
        </span>
      </div>

      <p className="mt-5 font-mono text-2xl font-bold tracking-tight text-slate-900 tabular-nums dark:text-white">
        {value}
      </p>
      <p className="mt-1 text-xs font-medium text-slate-600 dark:text-slate-400">{label}</p>
      {subtitle && (
        <p className="mt-0.5 text-[11px] text-slate-400 dark:text-slate-500">{subtitle}</p>
      )}
    </div>
  );
}