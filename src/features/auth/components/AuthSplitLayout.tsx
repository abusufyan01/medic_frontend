import React from 'react';
import { Activity, Moon, ShieldCheck, Sparkles, Sun } from 'lucide-react';
import { useTheme } from '@/app/theme/themeStore';

interface AuthSplitLayoutProps {
  eyebrow: string;
  title: string;
  subtitle: string;
  children: React.ReactNode;
}

export function AuthSplitLayout({ eyebrow, title, subtitle, children }: AuthSplitLayoutProps) {
  const { theme, toggleTheme } = useTheme();
  const appName = import.meta.env.VITE_APP_NAME || 'MediCore HMS';

  return (
    <div className="flex min-h-screen w-full bg-slate-50 text-slate-900 dark:bg-[#0B141A] dark:text-slate-100">
      {/* Left Hero Branding Panel (50% on desktop) */}
      <aside className="auth-brand-gradient relative hidden w-1/2 flex-col justify-between overflow-hidden border-r border-teal-900/40 p-12 text-white lg:flex">
        {/* Decorative subtle ring */}
        <div className="pointer-events-none absolute -bottom-32 -right-32 h-96 w-96 rounded-full border-[36px] border-teal-500/5" />

        {/* Top Logo */}
        <div className="relative z-10 flex items-center gap-3.5">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-500/20 text-teal-400 ring-1 ring-teal-400/30">
            <Activity className="h-6 w-6" />
          </div>
          <div>
            <p className="text-base font-bold tracking-tight text-white">{appName}</p>
            <p className="text-xs text-teal-200/70">Care Operations</p>
          </div>
        </div>

        {/* Center Value Proposition */}
        <div className="relative z-10 max-w-lg">
          <span className="inline-flex items-center gap-2 rounded-full border border-teal-400/25 bg-teal-950/60 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-widest text-teal-300">
            <Sparkles className="h-3.5 w-3.5 text-teal-400" />
            Modern Hospital Operations
          </span>

          <h2 className="mt-6 text-4xl font-bold leading-[1.15] tracking-tight text-white xl:text-5xl">
            Better coordination.
            <br />
            Better patient care.
          </h2>

          <p className="mt-5 text-base leading-relaxed text-slate-300/90">
            One secure workspace for appointments, clinical records, admissions, prescriptions, and
            billing.
          </p>
        </div>

        {/* Bottom Trust Indicators */}
        <div className="relative z-10 flex items-center gap-8 border-t border-white/10 pt-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-500/10 text-teal-400 ring-1 ring-teal-500/20">
              <ShieldCheck className="h-4 w-4" />
            </div>
            <div>
              <p className="text-xs font-semibold text-white">Secure access</p>
              <p className="text-[11px] text-slate-400">Role-based workspace</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-500/10 text-teal-400 ring-1 ring-teal-500/20">
              <Activity className="h-4 w-4" />
            </div>
            <div>
              <p className="text-xs font-semibold text-white">Connected care</p>
              <p className="text-[11px] text-slate-400">One clear patient view</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Right Form Panel */}
      <main className="relative flex w-full flex-col justify-between px-6 py-8 sm:px-12 lg:w-1/2">
        {/* Top bar with mobile brand + Light/Dark mode toggle */}
        <div className="flex items-center justify-between lg:justify-end">
          <div className="flex items-center gap-2.5 lg:hidden">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-600 text-white">
              <Activity className="h-5 w-5" />
            </div>
            <span className="text-sm font-bold text-slate-900 dark:text-white">{appName}</span>
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle color theme"
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 dark:border-[#1E323D] dark:bg-[#13222B] dark:text-teal-300 dark:hover:bg-[#192C38]"
          >
            {theme === 'dark' ? (
              <>
                <Sun className="h-3.5 w-3.5 text-teal-400" />
                <span>Light mode</span>
              </>
            ) : (
              <>
                <Moon className="h-3.5 w-3.5 text-slate-600" />
                <span>Dark mode</span>
              </>
            )}
          </button>
        </div>

        {/* Centered Form Container */}
        <div className="mx-auto my-auto w-full max-w-md py-8">
          <p className="text-xs font-bold uppercase tracking-widest text-teal-600 dark:text-teal-400">
            {eyebrow}
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            {title}
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{subtitle}</p>

          <div className="mt-7">{children}</div>
        </div>

        {/* Subtle Footer */}
        <p className="text-center text-xs text-slate-500 dark:text-slate-500">
          Secure access to your hospital workspace
        </p>
      </main>
    </div>
  );
}