import { useEffect } from 'react';
import { useForm, useWatch} from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, Save, ShieldAlert } from 'lucide-react';
import {
  BLOOD_GROUPS,
  GENDERS,
  isMinorDob,
  patientSchema,
  type PatientFormValues,
} from '@/features/patients/schemas/patientSchema';
import { Button } from '@/components/ui/Button';
import { getPatientDisplayName, type PatientRecord } from '@/api/patients';
import { applyServerFieldErrors } from '@/utils/formErrors';

interface PatientFormProps {
  initialData?: PatientRecord | null;
  submitLabel: string;
  isSubmitting: boolean;
  serverError: unknown;
  bannerMessage?: string | null;
  onCancel: () => void;
  onSubmitValues: (values: PatientFormValues) => void | Promise<void>;
}

const INPUT_CLASS =
  'mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20 dark:border-[#1E323D] dark:bg-[#13222B] dark:text-slate-100 dark:placeholder:text-slate-500';

export function PatientForm({
  initialData,
  submitLabel,
  isSubmitting,
  serverError,
  bannerMessage,
  onCancel,
  onSubmitValues,
}: PatientFormProps) {
  const {
    register,
    handleSubmit,
    reset,
    setError,
    control,
    formState: { errors },
  } = useForm<PatientFormValues>({
    resolver: zodResolver(patientSchema),
    mode: 'onBlur',
    defaultValues: {
      name: '',
      date_of_birth: '',
      gender: 'male',
      blood_group: '',
      phone: '',
      email: '',
      national_id: '',
      address: '',
      city: '',
      guardian_name: '',
      guardian_phone: '',
      emergency_contact_name: '',
      emergency_contact_phone: '',
      emergency_contact_relation: '',
      allergies: '',
      chronic_conditions: '',
      notes: '',
    },
  });

  const watchedDob = useWatch({ control, name: 'date_of_birth' }) ?? '';
const isMinor = isMinorDob(watchedDob);
  useEffect(() => {
    if (initialData) {
      reset({
        name: getPatientDisplayName(initialData),
        date_of_birth: initialData.date_of_birth?.slice(0, 10) ?? '',
        gender: initialData.gender ?? 'male',
        blood_group: initialData.blood_group ?? '',
        phone: initialData.phone ?? '',
        email: initialData.email ?? '',
        national_id: initialData.national_id ?? '',
        address: initialData.address ?? '',
        city: initialData.city ?? '',
        guardian_name: initialData.guardian_name ?? '',
        guardian_phone: initialData.guardian_phone ?? '',
        emergency_contact_name: initialData.emergency_contact_name ?? '',
        emergency_contact_phone: initialData.emergency_contact_phone ?? '',
        emergency_contact_relation: initialData.emergency_contact_relation ?? '',
        allergies: initialData.allergies ?? '',
        chronic_conditions: initialData.chronic_conditions ?? '',
        notes: initialData.notes ?? '',
      });
    }
  }, [initialData, reset]);

  useEffect(() => {
    if (serverError) {
      applyServerFieldErrors(serverError, setError);
    }
  }, [serverError, setError]);

  return (
    <form
      onSubmit={handleSubmit(onSubmitValues)}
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

      {/* Section 1: Demographics */}
      <div>
        <h2 className="text-xs font-bold uppercase tracking-widest text-teal-600 dark:text-teal-400">
          1. Personal Demographics
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="sm:col-span-2 lg:col-span-2">
            <label
              htmlFor="name"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Full Name <span className="text-rose-500">*</span>
            </label>
            <input
              id="name"
              type="text"
              placeholder="e.g. Subhan Ali"
              {...register('name')}
              className={INPUT_CLASS}
            />
            {errors.name && (
              <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{errors.name.message}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="date_of_birth"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Date of Birth <span className="text-rose-500">*</span>
            </label>
            <input
              id="date_of_birth"
              type="date"
              {...register('date_of_birth')}
              className={INPUT_CLASS}
            />
            {errors.date_of_birth && (
              <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                {errors.date_of_birth.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="gender"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Gender <span className="text-rose-500">*</span>
            </label>
            <select id="gender" {...register('gender')} className={INPUT_CLASS}>
              {GENDERS.map((g) => (
                <option key={g} value={g}>
                  {g.charAt(0).toUpperCase() + g.slice(1)}
                </option>
              ))}
            </select>
            {errors.gender && (
              <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                {errors.gender.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="blood_group"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Blood Group
            </label>
            <select id="blood_group" {...register('blood_group')} className={INPUT_CLASS}>
              <option value="">Unknown / Not tested</option>
              {BLOOD_GROUPS.map((bg) => (
                <option key={bg} value={bg}>
                  {bg}
                </option>
              ))}
            </select>
            {errors.blood_group && (
              <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                {errors.blood_group.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="national_id"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              National ID / CNIC
            </label>
            <input
              id="national_id"
              type="text"
              placeholder="e.g. 34101-1234567-1"
              {...register('national_id')}
              className={`${INPUT_CLASS} font-mono`}
            />
            {errors.national_id && (
              <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                {errors.national_id.message}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Section 2: Contact & Address */}
      <div className="border-t border-slate-200 pt-6 dark:border-[#1E323D]">
        <h2 className="text-xs font-bold uppercase tracking-widest text-teal-600 dark:text-teal-400">
          2. Contact &amp; Residential Address
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label
              htmlFor="phone"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Primary Phone <span className="text-rose-500">*</span>
            </label>
            <input
              id="phone"
              type="tel"
              placeholder="+92 300 1234567"
              {...register('phone')}
              className={`${INPUT_CLASS} font-mono`}
            />
            {errors.phone && (
              <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{errors.phone.message}</p>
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
              placeholder="patient@example.com"
              {...register('email')}
              className={INPUT_CLASS}
            />
            {errors.email && (
              <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{errors.email.message}</p>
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
          </div>
        </div>
      </div>

      {/* Section 3: Guardian Details (Required for Patients Under 18) */}
      <div
        className={`rounded-xl border p-4 transition ${
          isMinor
            ? 'border-amber-500/40 bg-amber-500/5'
            : 'border-slate-200 bg-slate-50/40 dark:border-[#1E323D] dark:bg-[#0D181F]/60'
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-teal-600 dark:text-teal-400">
            <ShieldAlert className="h-4 w-4 text-amber-500" />
            3. Legal Guardian {isMinor ? '(Required — Patient Under 18)' : '(If Minor)'}
          </h2>
          {isMinor && (
            <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700 dark:text-amber-300">
              Minor Patient
            </span>
          )}
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="guardian_name"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Guardian Full Name {isMinor && <span className="text-rose-500">*</span>}
            </label>
            <input
              id="guardian_name"
              type="text"
              placeholder="Parent or legal guardian name"
              {...register('guardian_name')}
              className={INPUT_CLASS}
            />
            {errors.guardian_name && (
              <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                {errors.guardian_name.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="guardian_phone"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Guardian Phone {isMinor && <span className="text-rose-500">*</span>}
            </label>
            <input
              id="guardian_phone"
              type="tel"
              placeholder="+92 300 0000000"
              {...register('guardian_phone')}
              className={`${INPUT_CLASS} font-mono`}
            />
            {errors.guardian_phone && (
              <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                {errors.guardian_phone.message}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Section 4: Emergency Contact */}
      <div className="border-t border-slate-200 pt-6 dark:border-[#1E323D]">
        <h2 className="text-xs font-bold uppercase tracking-widest text-teal-600 dark:text-teal-400">
          4. Emergency Contact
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
          </div>
        </div>
      </div>

      {/* Section 5: Clinical Intake Notes */}
      <div className="border-t border-slate-200 pt-6 dark:border-[#1E323D]">
        <h2 className="text-xs font-bold uppercase tracking-widest text-teal-600 dark:text-teal-400">
          5. Allergies &amp; Medical Background
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="allergies"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Known Allergies
            </label>
            <textarea
              id="allergies"
              rows={2}
              placeholder="e.g. Penicillin, Peanuts, None known"
              {...register('allergies')}
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <label
              htmlFor="chronic_conditions"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Chronic Conditions
            </label>
            <textarea
              id="chronic_conditions"
              rows={2}
              placeholder="e.g. Hypertension, Type 2 Diabetes"
              {...register('chronic_conditions')}
              className={INPUT_CLASS}
            />
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="notes"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Front-Desk / Intake Notes
            </label>
            <textarea
              id="notes"
              rows={2}
              placeholder="Optional administrative or accessibility remarks"
              {...register('notes')}
              className={INPUT_CLASS}
            />
          </div>
        </div>
      </div>

      {/* Form Footer */}
      <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-5 dark:border-[#1E323D]">
        <Button type="button" variant="secondary" onClick={onCancel} disabled={isSubmitting}>
          Cancel
        </Button>
        <Button type="submit" isLoading={isSubmitting}>
          <Save className="h-4 w-4" />
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}