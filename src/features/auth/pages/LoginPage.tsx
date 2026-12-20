import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowRight, Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { loginSchema, type LoginFormValues } from '@/features/auth/schemas/authSchemas';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { applyServerFieldErrors } from '@/utils/formErrors';
import { AuthSplitLayout } from '@/features/auth/components/AuthSplitLayout';

export function LoginPage() {
  const { isAuthenticated, isInitializing, login, getLandingRoute } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [bannerError, setBannerError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  const fromLocation = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname;

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    mode: 'onBlur',
  });

  if (!isInitializing && isAuthenticated) {
    const defaultLanding = getLandingRoute();
    const isRoleHome = ['/admin', '/reception', '/doctor', '/finance', '/portal'].includes(
      fromLocation ?? '',
    );
    return <Navigate to={fromLocation && !isRoleHome ? fromLocation : defaultLanding} replace />;
  }

  const onSubmit = async (values: LoginFormValues) => {
    setBannerError(null);
    try {
      const loggedInUser = await login(values);
      const defaultLanding = getLandingRoute(loggedInUser);
      const isRoleHome = ['/admin', '/reception', '/doctor', '/finance', '/portal'].includes(
        fromLocation ?? '',
      );
      const destination =
        fromLocation && !isRoleHome ? fromLocation : defaultLanding;
      navigate(destination, { replace: true });
    } catch (err) {
      const msg = applyServerFieldErrors(err, setError);
      setBannerError(msg);
    }
  };

  return (
    <AuthSplitLayout
      eyebrow="Hospital Workspace & Portal"
      title="Sign in to your account"
      subtitle="Enter your hospital staff or patient portal credentials to continue."
    >
      {bannerError && (
        <div
          role="alert"
          className="mb-5 flex items-start gap-2.5 rounded-lg border border-rose-500/30 bg-rose-500/10 p-3.5 text-sm text-rose-700 dark:text-rose-300"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
          <span>{bannerError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <div>
          <label
            htmlFor="email"
            className="block text-xs font-medium text-slate-700 dark:text-slate-300"
          >
            Email
          </label>
          <div className="relative mt-1.5">
            <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
            <input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="you@hospital.com"
              {...register('email')}
              className="block w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20 dark:border-[#1E323D] dark:bg-[#13222B] dark:text-slate-100 dark:placeholder:text-slate-500"
            />
          </div>
          {errors.email && (
            <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{errors.email.message}</p>
          )}
        </div>

        <div>
          <div className="flex items-center justify-between">
            <label
              htmlFor="password"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Password
            </label>
            <Link
              to="/forgot-password"
              className="text-xs font-medium text-teal-600 hover:text-teal-500 dark:text-teal-400"
            >
              Forgot password?
            </Link>
          </div>
          <div className="relative mt-1.5">
            <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              placeholder="Enter your password"
              {...register('password')}
              className="block w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20 dark:border-[#1E323D] dark:bg-[#13222B] dark:text-slate-100 dark:placeholder:text-slate-500"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 transition hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {errors.password && (
            <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
              {errors.password.message}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-2 flex w-full items-center justify-between rounded-lg bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2 disabled:opacity-60 dark:bg-teal-600 dark:hover:bg-teal-500 dark:focus:ring-offset-[#0B141A]"
        >
          <span>{isSubmitting ? 'Signing in...' : 'Sign in'}</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </form>

      <div className="mt-6 text-center text-sm text-slate-600 dark:text-slate-400">
        New patient?{' '}
        <Link
          to="/register"
          className="font-semibold text-teal-600 hover:text-teal-500 dark:text-teal-400"
        >
          Create portal account
        </Link>
      </div>
    </AuthSplitLayout>
  );
}