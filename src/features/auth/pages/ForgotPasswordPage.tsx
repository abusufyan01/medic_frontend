import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowRight, CheckCircle2, Mail } from 'lucide-react';
import {
  forgotPasswordSchema,
  type ForgotPasswordFormValues,
} from '@/features/auth/schemas/authSchemas';
import { forgotPasswordRequest } from '@/api/auth';
import { applyServerFieldErrors } from '@/utils/formErrors';
import { AuthSplitLayout } from '@/features/auth/components/AuthSplitLayout';

export function ForgotPasswordPage() {
  const [bannerError, setBannerError] = useState<string | null>(null);
  const [submittedMessage, setSubmittedMessage] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    mode: 'onBlur',
  });

  const onSubmit = async (values: ForgotPasswordFormValues) => {
    setBannerError(null);
    setSubmittedMessage(null);
    try {
      const res = await forgotPasswordRequest(values);
      setSubmittedMessage(res.message);
    } catch (err) {
      const msg = applyServerFieldErrors(err, setError);
      setBannerError(msg);
    }
  };

  return (
    <AuthSplitLayout
      eyebrow="Account Recovery"
      title="Reset your password"
      subtitle="Enter your registered email address and we will send a password reset link."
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

      {submittedMessage ? (
        <div className="space-y-4">
          <div className="flex items-start gap-2.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-800 dark:text-emerald-300">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
            <span>{submittedMessage}</span>
          </div>
          <Link
            to="/login"
            className="flex w-full items-center justify-between rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-[#1E323D] dark:bg-[#13222B] dark:text-slate-200 dark:hover:bg-[#192C38]"
          >
            <span>Back to Sign in</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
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
                placeholder="you@example.com"
                {...register('email')}
                className="block w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20 dark:border-[#1E323D] dark:bg-[#13222B] dark:text-slate-100 dark:placeholder:text-slate-500"
              />
            </div>
            {errors.email && (
              <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{errors.email.message}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="flex w-full items-center justify-between rounded-lg bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2 disabled:opacity-60 dark:focus:ring-offset-[#0B141A]"
          >
            <span>{isSubmitting ? 'Sending reset link...' : 'Send reset link'}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>
      )}

      <div className="mt-6 text-center text-sm text-slate-600 dark:text-slate-400">
        Remembered your password?{' '}
        <Link
          to="/login"
          className="font-semibold text-teal-600 hover:text-teal-500 dark:text-teal-400"
        >
          Sign in
        </Link>
      </div>
    </AuthSplitLayout>
  );
}