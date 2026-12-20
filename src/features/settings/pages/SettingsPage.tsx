import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Save } from 'lucide-react';
import { fetchSettings, updateSettings } from '@/api/settings';
import { settingsSchema, type SettingsFormValues } from '@/features/settings/schemas/settingsSchema';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/Button';
import { LoadingState } from '@/components/ui/LoadingState';
import { ErrorState } from '@/components/ui/ErrorState';
import { Can } from '@/features/auth/components/Can';
import { applyServerFieldErrors } from '@/utils/formErrors';
import { useToast } from '@/app/toast/toastStore';

export function SettingsPage() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['settings'],
    queryFn: fetchSettings,
  });

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<SettingsFormValues>({
    resolver: zodResolver(settingsSchema),
    mode: 'onBlur',
  });

  useEffect(() => {
    if (data) {
      reset({
        hospital_name: data.hospital_name ?? '',
        currency: data.currency ?? 'PKR',
        timezone: data.timezone ?? 'Asia/Karachi',
        tax_rate: Number(data.tax_rate ?? 0),
        slot_hold_minutes: Number(data.slot_hold_minutes ?? 10),
        cancellation_cutoff_hours: Number(data.cancellation_cutoff_hours ?? 24),
        discount_approval_limit_percent: Number(data.discount_approval_limit_percent ?? 10),
        refund_approval_limit_amount: Number(data.refund_approval_limit_amount ?? 5000),
        require_clearance_before_discharge: Boolean(data.require_clearance_before_discharge ?? true),
      });
    }
  }, [data, reset]);

  const mutation = useMutation({
    mutationFn: updateSettings,
    onSuccess: (updated) => {
      queryClient.setQueryData(['settings'], updated);
      toast({
        variant: 'success',
        title: 'Settings saved',
        description: 'Hospital configuration and operational limits have been updated.',
      });
    },
    onError: (err) => {
      applyServerFieldErrors(err, setError);
    },
  });

  if (isLoading) return <LoadingState message="Loading hospital settings..." />;
  if (isError) {
    return (
      <ErrorState
        title="Failed to load settings"
        error={error}
        onRetry={() => void refetch()}
      />
    );
  }

  return (
    <div>
      <PageHeader
        eyebrow="System Configuration"
        title="Hospital Settings"
        subtitle="Configure hospital identity, currency, booking holds, cancellation cut-offs, and approval limits."
      />

      <form
        onSubmit={handleSubmit((vals) => mutation.mutate(vals))}
        className="space-y-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-[#1E323D] dark:bg-[#111E26]"
        noValidate
      >
        {/* General Identity & Localization */}
        <div>
          <h2 className="text-sm font-bold uppercase tracking-wider text-teal-600 dark:text-teal-400">
            Hospital Identity &amp; Localization
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor="hospital_name"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Hospital Name
              </label>
              <input
                id="hospital_name"
                type="text"
                {...register('hospital_name')}
                className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-teal-500 focus:outline-none dark:border-[#1E323D] dark:bg-[#13222B] dark:text-slate-100"
              />
              {errors.hospital_name && (
                <p className="mt-1 text-xs text-rose-600">{errors.hospital_name.message}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="currency"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Currency (ISO Code)
              </label>
              <input
                id="currency"
                type="text"
                maxLength={3}
                placeholder="PKR"
                {...register('currency')}
                className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 font-mono text-sm uppercase text-slate-900 focus:border-teal-500 focus:outline-none dark:border-[#1E323D] dark:bg-[#13222B] dark:text-slate-100"
              />
              {errors.currency && (
                <p className="mt-1 text-xs text-rose-600">{errors.currency.message}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="timezone"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Time Zone
              </label>
              <input
                id="timezone"
                type="text"
                placeholder="Asia/Karachi"
                {...register('timezone')}
                className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 font-mono text-sm text-slate-900 focus:border-teal-500 focus:outline-none dark:border-[#1E323D] dark:bg-[#13222B] dark:text-slate-100"
              />
              {errors.timezone && (
                <p className="mt-1 text-xs text-rose-600">{errors.timezone.message}</p>
              )}
            </div>
          </div>
        </div>

        {/* Appointment & Refund Policy */}
        <div className="border-t border-slate-200 pt-6 dark:border-[#1E323D]">
          <h2 className="text-sm font-bold uppercase tracking-wider text-teal-600 dark:text-teal-400">
            Booking &amp; Cancellation Policies
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="slot_hold_minutes"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Unpaid Slot Hold Duration (Minutes · BR-APT-03)
              </label>
              <input
                id="slot_hold_minutes"
                type="number"
                {...register('slot_hold_minutes', { valueAsNumber: true })}
                className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 font-mono text-sm text-slate-900 focus:border-teal-500 focus:outline-none dark:border-[#1E323D] dark:bg-[#13222B] dark:text-slate-100"
              />
              {errors.slot_hold_minutes && (
                <p className="mt-1 text-xs text-rose-600">{errors.slot_hold_minutes.message}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="cancellation_cutoff_hours"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Patient Cancellation Cut-off (Hours · BR-APT-05)
              </label>
              <input
                id="cancellation_cutoff_hours"
                type="number"
                {...register('cancellation_cutoff_hours', { valueAsNumber: true })}
                className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 font-mono text-sm text-slate-900 focus:border-teal-500 focus:outline-none dark:border-[#1E323D] dark:bg-[#13222B] dark:text-slate-100"
              />
              {errors.cancellation_cutoff_hours && (
                <p className="mt-1 text-xs text-rose-600">
                  {errors.cancellation_cutoff_hours.message}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Financial & Discharge Thresholds */}
        <div className="border-t border-slate-200 pt-6 dark:border-[#1E323D]">
          <h2 className="text-sm font-bold uppercase tracking-wider text-teal-600 dark:text-teal-400">
            Financial Approval Limits &amp; Discharge Rules
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor="tax_rate"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Default Tax Rate (%)
              </label>
              <input
                id="tax_rate"
                type="number"
                step="0.01"
                {...register('tax_rate', { valueAsNumber: true })}
                className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 font-mono text-sm text-slate-900 focus:border-teal-500 focus:outline-none dark:border-[#1E323D] dark:bg-[#13222B] dark:text-slate-100"
              />
              {errors.tax_rate && (
                <p className="mt-1 text-xs text-rose-600">{errors.tax_rate.message}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="discount_approval_limit_percent"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Discount Approval Limit (% · BR-BIL-05)
              </label>
              <input
                id="discount_approval_limit_percent"
                type="number"
                step="0.01"
                {...register('discount_approval_limit_percent', { valueAsNumber: true })}
                className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 font-mono text-sm text-slate-900 focus:border-teal-500 focus:outline-none dark:border-[#1E323D] dark:bg-[#13222B] dark:text-slate-100"
              />
              {errors.discount_approval_limit_percent && (
                <p className="mt-1 text-xs text-rose-600">
                  {errors.discount_approval_limit_percent.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="refund_approval_limit_amount"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Refund Approval Limit (Amount · BR-BIL-07)
              </label>
              <input
                id="refund_approval_limit_amount"
                type="number"
                step="0.01"
                {...register('refund_approval_limit_amount', { valueAsNumber: true })}
                className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 font-mono text-sm text-slate-900 focus:border-teal-500 focus:outline-none dark:border-[#1E323D] dark:bg-[#13222B] dark:text-slate-100"
              />
              {errors.refund_approval_limit_amount && (
                <p className="mt-1 text-xs text-rose-600">
                  {errors.refund_approval_limit_amount.message}
                </p>
              )}
            </div>
          </div>

          <div className="mt-4">
            <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                {...register('require_clearance_before_discharge')}
                className="rounded border-slate-300 text-teal-600 focus:ring-teal-500"
              />
              <span>
                Require invoice balance clearance before inpatient discharge unless Admin overrides
                (BR-ADM-06)
              </span>
            </label>
          </div>
        </div>

        <Can permission="settings.manage">
          <div className="flex justify-end border-t border-slate-200 pt-5 dark:border-[#1E323D]">
            <Button type="submit" isLoading={mutation.isPending}>
              <Save className="h-4 w-4" />
              Save Settings
            </Button>
          </div>
        </Can>
      </form>
    </div>
  );
}