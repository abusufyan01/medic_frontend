import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { useAuth } from '@/features/auth/hooks/useAuth';

export function NotFoundPage() {
  const { isAuthenticated, getLandingRoute } = useAuth();

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-slate-50 p-6 text-center dark:bg-[#0B141A]">
      <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-8 shadow-sm dark:border-[#1E323D] dark:bg-[#111E26]">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-teal-500/10 text-teal-600 ring-1 ring-teal-500/20 dark:text-teal-400">
          <Compass className="h-6 w-6" />
        </div>
        <p className="mt-4 font-mono text-xs font-semibold uppercase tracking-widest text-teal-600 dark:text-teal-400">
          Error 404 · Not Found
        </p>
        <h1 className="mt-1 text-xl font-bold text-slate-900 dark:text-white">Page not found</h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          The page or record you requested does not exist or may have been moved.
        </p>

        <div className="mt-6">
          <Link
            to={isAuthenticated ? getLandingRoute() : '/login'}
            className="inline-flex justify-center rounded-lg bg-teal-600 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-500"
          >
            {isAuthenticated ? 'Return to dashboard' : 'Back to Sign in'}
          </Link>
        </div>
      </div>
    </main>
  );
}