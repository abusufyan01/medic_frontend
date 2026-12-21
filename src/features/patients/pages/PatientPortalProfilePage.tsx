import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  AlertCircle,
  AlertTriangle,
  HeartPulse,
  Lock,
  Save,
  ShieldCheck,
} from 'lucide-react';
import {
  calculatePatientAge,
  fetchMyPatientProfile,
  getPatientDisplayName,
  updateMyPatientProfile,
} from '@/api/patients';
import { NormalizedApiError } from '@/api/client';
import {
  portalProfileSchema,
  type PortalProfileFormValues,
} from '@/features/patients/schemas/portalProfileSchema';
import { PageHeader } from '@/components/layout/PageHeader';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { LoadingState } from '@/components/ui/LoadingState';
import { ErrorState } from '@/components/ui/ErrorState';
import { useToast } from '@/app/toast/toastStore';
import { applyServerFieldErrors } from '@/utils/formErrors';

const INPUT_CLASS =
  'mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20 dark:border-[#1E323D] dark:bg-[#13222B] dark:text-slate-100 dark:placeholder:text-slate-500';

export function PatientPortalProfilePage() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [bannerMessage, setBannerMessage] = useState<string | null>(null);

  const {
    data: patient,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ['portal', 'profile'],
    queryFn: fetchMyPatientProfile,
  });

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isDirty },
  } = useForm<PortalProfileFormValues>({
    resolver: zodResolver(portalProfileSchema),
    mode: 'onBlur',
    defaultValues: {
      phone: '',
      email: '',
      address: '',
      city: '',
      emergency_contact_name: '',
      emergency_contact_phone: '',
      emergency_contact_relation: '',
    },
  });

  useEffect(() => {
    if (patient) {
      reset({
        phone: patient.phone ?? '',
        email: patient.email ?? '',
        address: patient.address ?? '',
        city: patient.city ?? '',
        emergency_contact_name: patient.emergency_contact_name ?? '',
        emergency_contact_phone: patient.emergency_contact_phone ?? '',
        emergency_contact_relation: patient.emergency_contact_relation ?? '',
      });
    }
  }, [patient, reset]);

  const updateMutation = useMutation({
    mutationFn: (values: PortalProfileFormValues) =>
      updateMyPatientProfile({
        phone: values.phone,
        email: values.email || null,
        address: values.address || null,
        city: values.city || null,
        emergency_contact_name: values.emergency_contact_name || null,
        emergency_contact_phone: values.emergency_contact_phone || null,
        emergency_contact_relation: values.emergency_contact_relation || null,
      }),
    onSuccess: (updated) => {
      setBannerMessage(null);
      reset({
        phone: updated.phone ?? '',
        email: updated.email ?? '',
        address: updated.address ?? '',
        city: updated.city ?? '',
        emergency_contact_name: updated.emergency_contact_name ?? '',
        emergency_contact_phone: updated.emergency_contact_phone ?? '',
        emergency_contact_relation: updated.emergency_contact_relation ?? '',
      });
      void queryClient.invalidateQueries({ queryKey: ['portal', 'profile'] });
      toast({
        variant: 'success',
        title: 'Contact details updated',
        description: 'Your phone, address, and emergency contact details have been saved.',
      });
    },
    onError: (err) => {
      applyServerFieldErrors(err, setError);
      if (err instanceof NormalizedApiError && err.status !== 422) {
        setBannerMessage(err.message);
      }
    },
  });

  if (isLoading) return <LoadingState message="Loading your patient profile..." />;
  if (isError || !patient) {
    return (
      <ErrorState
        title="Unable to load your patient profile"
        error={error}
        onRetry={() => void refetch()}
      />
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Patient Portal"
        title="My Profile"
        subtitle="Review your verified hospital record and keep your contact and emergency details up to date."
      />

      {/* Read-Only Verified Hospital Identity & Clinical Summary */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-[#1E323D] dark:bg-[#111E26]">
        <div className="flex flex-col gap-3 border-b border-slate-200 pb-4 sm:flex-row sm:items-center sm:justify-between dark:border-[#1E323D]">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-5 w-5 text-teal-600 dark:text-teal-400" />
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                Verified Hospital Identity
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                To update legal name, date of birth, or clinical alerts, please visit the reception
                desk.
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 self-start rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[11px] font-medium text-slate-600 sm:self-auto dark:border-[#1E323D] dark:bg-[#0D181F] dark:text-slate-400">
            <Lock className="h-3 w-3 text-slate-400" />
            Read-Only Record
          </span>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-lg border border-slate-200/80 bg-slate-50/70 p-3.5 dark:border-[#1E323D] dark:bg-[#0D181F]">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Patient Number
            </p>
            <p className="mt-1 font-mono text-sm font-bold text-teal-600 dark:text-teal-400">
              {patient.patient_number}
            </p>
          </div>

          <div className="rounded-lg border border-slate-200/80 bg-slate-50/70 p-3.5 dark:border-[#1E323D] dark:bg-[#0D181F]">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Full Name
            </p>
            <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-white">
              {getPatientDisplayName(patient)}
            </p>
          </div>

          <div className="rounded-lg border border-slate-200/80 bg-slate-50/70 p-3.5 dark:border-[#1E323D] dark:bg-[#0D181F]">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Date of Birth &amp; Age
            </p>
            <p className="mt-1 font-mono text-xs font-medium text-slate-800 dark:text-slate-200">
              {patient.date_of_birth?.slice(0, 10)} ({calculatePatientAge(patient.date_of_birth)})
            </p>
          </div>

          <div className="rounded-lg border border-slate-200/80 bg-slate-50/70 p-3.5 dark:border-[#1E323D] dark:bg-[#0D181F]">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Gender &amp; Blood Group
            </p>
            <div className="mt-1 flex items-center gap-2">
              <span className="text-sm font-medium capitalize text-slate-800 dark:text-slate-200">
                {patient.gender}
              </span>
              {patient.blood_group && <Badge tone="rose">{patient.blood_group}</Badge>}
            </div>
          </div>
        </div>

        {(patient.allergies || patient.chronic_conditions) && (
          <div className="mt-4 grid grid-cols-1 gap-3 border-t border-slate-200 pt-4 sm:grid-cols-2 dark:border-[#1E323D]">
            <div className="flex items-start gap-2 text-xs">
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-500" />
              <div>
                <span className="font-semibold text-slate-700 dark:text-slate-300">
                  Recorded Allergies:{' '}
                </span>
                <span className="text-slate-600 dark:text-slate-400">
                  {patient.allergies || 'None reported'}
                </span>
              </div>
            </div>

            <div className="flex items-start gap-2 text-xs">
              <HeartPulse className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-500" />
              <div>
                <span className="font-semibold text-slate-700 dark:text-slate-300">
                  Chronic Conditions:{' '}
                </span>
                <span className="text-slate-600 dark:text-slate-400">
                  {patient.chronic_conditions || 'None reported'}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Editable Permitted Contact Fields Form */}
      <form
        onSubmit={handleSubmit((values) => {
          setBannerMessage(null);
          updateMutation.mutate(values);
        })}
        className="space-y-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-[#1E323D] dark:bg-[#111E26]"
        noValidate
      >
        {bannerMessage && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-lg border border-rose-500/30 bg-rose-500/10 p-3.5 text-sm text-rose-700 dark:text-rose-300"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
            <span>{bannerMessage}</span>
          </div>
        )}

        <div>
          <h2 className="text-xs font-bold uppercase tracking-widest text-teal-600 dark:text-teal-400">
            Contact &amp; Residential Details
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label
                htmlFor="phone"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Phone Number <span className="text-rose-500">*</span>
              </label>
              <input
                id="phone"
                type="tel"
                placeholder="+92 300 1234567"
                {...register('phone')}
                className={`${INPUT_CLASS} font-mono`}
              />
              {errors.phone && (
                <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                  {errors.phone.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="email"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Email Address
              </label>
              <input
                id="email"
                type="email"
                placeholder="you@example.com"
                {...register('email')}
                className={INPUT_CLASS}
              />
              {errors.email && (
                <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                  {errors.email.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="city"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                City
              </label>
              <input
                id="city"
                type="text"
                placeholder="e.g. Lahore"
                {...register('city')}
                className={INPUT_CLASS}
              />
              {errors.city && (
                <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                  {errors.city.message}
                </p>
              )}
            </div>

            <div className="sm:col-span-2 lg:col-span-3">
              <label
                htmlFor="address"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Street Address
              </label>
              <input
                id="address"
                type="text"
                placeholder="House / Street / Sector"
                {...register('address')}
                className={INPUT_CLASS}
              />
              {errors.address && (
                <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                  {errors.address.message}
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="border-t border-slate-200 pt-6 dark:border-[#1E323D]">
          <h2 className="text-xs font-bold uppercase tracking-widest text-teal-600 dark:text-teal-400">
            Emergency Contact
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor="emergency_contact_name"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Contact Person Name
              </label>
              <input
                id="emergency_contact_name"
                type="text"
                placeholder="Full name"
                {...register('emergency_contact_name')}
                className={INPUT_CLASS}
              />
              {errors.emergency_contact_name && (
                <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                  {errors.emergency_contact_name.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="emergency_contact_phone"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Emergency Phone
              </label>
              <input
                id="emergency_contact_phone"
                type="tel"
                placeholder="+92 321 7654321"
                {...register('emergency_contact_phone')}
                className={`${INPUT_CLASS} font-mono`}
              />
              {errors.emergency_contact_phone && (
                <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                  {errors.emergency_contact_phone.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="emergency_contact_relation"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Relationship
              </label>
              <input
                id="emergency_contact_relation"
                type="text"
                placeholder="e.g. Father, Spouse, Sibling"
                {...register('emergency_contact_relation')}
                className={INPUT_CLASS}
              />
              {errors.emergency_contact_relation && (
                <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                  {errors.emergency_contact_relation.message}
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-5 dark:border-[#1E323D]">
          <Button
            type="button"
            variant="secondary"
            disabled={!isDirty || updateMutation.isPending}
            onClick={() => reset()}
          >
            Discard Changes
          </Button>
          <Button type="submit" isLoading={updateMutation.isPending}>
            <Save className="h-4 w-4" />
            Save Contact Details
          </Button>
        </div>
      </form>
    </div>
  );
}