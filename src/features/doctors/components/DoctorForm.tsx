import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, Save } from 'lucide-react';
import {
  doctorCreateSchema,
  doctorEditSchema,
  type DoctorFormValues,
} from '@/features/doctors/schemas/doctorSchema';
import {
  getDoctorDepartmentName,
  getDoctorSpecializationName,
  type DepartmentRecord,
  type DoctorRecord,
  type SpecializationRecord,
} from '@/api/doctors';
import { Button } from '@/components/ui/Button';
import { applyServerFieldErrors } from '@/utils/formErrors';

interface DoctorFormProps {
  mode: 'create' | 'edit';
  initialData?: DoctorRecord | null;
  departments: DepartmentRecord[];
  specializations: SpecializationRecord[];
  submitLabel: string;
  isSubmitting: boolean;
  serverError: unknown;
  bannerMessage?: string | null;
  onCancel: () => void;
  onSubmitValues: (values: DoctorFormValues) => void | Promise<void>;
}

const INPUT_CLASS =
  'mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20 dark:border-[#1E323D] dark:bg-[#13222B] dark:text-slate-100 dark:placeholder:text-slate-500';

export function DoctorForm({
  mode,
  initialData,
  departments,
  specializations,
  submitLabel,
  isSubmitting,
  serverError,
  bannerMessage,
  onCancel,
  onSubmitValues,
}: DoctorFormProps) {
  const {
    register,
    handleSubmit,
    reset,
    setError,
    setValue,
    formState: { errors },
  } = useForm<DoctorFormValues>({
    resolver: zodResolver(mode === 'create' ? doctorCreateSchema : doctorEditSchema),
    mode: 'onBlur',
    defaultValues: {
      name: '',
      email: '',
      password: '',
      department_id: '',
      specialization_id: '',
      specialization: '',
      license_number: '',
      qualification: '',
      phone: '',
      experience_years: 0,
      consultation_fee: 1500,
      slot_duration_minutes: 15,
      bio: '',
      is_active: true,
    },
  });

  useEffect(() => {
    if (initialData) {
      const rawName = (initialData.full_name ?? initialData.name ?? initialData.user?.name ?? '').replace(
        /^Dr\.?\s+/i,
        '',
      );
      const deptName = getDoctorDepartmentName(initialData);
      const specName = getDoctorSpecializationName(initialData);

      const matchedDept = departments.find((d) => d.name === deptName);
      const matchedSpec = specializations.find((s) => s.name === specName);

      reset({
        name: rawName,
        email: initialData.user?.email ?? '',
        password: '',
        department_id: matchedDept ? String(matchedDept.id) : '',
        specialization_id: matchedSpec ? String(matchedSpec.id) : '',
        specialization: specName,
        phone: initialData.phone ?? initialData.user?.phone ?? ''
      });
    }
  }, [initialData, departments, specializations, reset]);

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

      {/* Section 1: User Account Credentials */}
      <div>
        <h2 className="text-xs font-bold uppercase tracking-widest text-teal-600 dark:text-teal-400">
          1. Doctor Login Account (Role: Doctor)
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label
              htmlFor="doc_name"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Full Name <span className="text-rose-500">*</span>
            </label>
            <input
              id="doc_name"
              type="text"
              placeholder="e.g. Kamran Siddiqui"
              {...register('name')}
              className={INPUT_CLASS}
            />
            {errors.name && (
              <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{errors.name.message}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="doc_email"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Login Email <span className="text-rose-500">*</span>
            </label>
            <input
              id="doc_email"
              type="email"
              placeholder="doctor@medicore.test"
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
              htmlFor="doc_password"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              {mode === 'create' ? (
                <>
                  Temporary Password <span className="text-rose-500">*</span>
                </>
              ) : (
                'Reset Password (Optional)'
              )}
            </label>
            <input
              id="doc_password"
              type="password"
              placeholder={mode === 'create' ? 'Min 8 characters' : 'Leave blank to keep current'}
              {...register('password')}
              className={INPUT_CLASS}
            />
            {errors.password && (
              <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                {errors.password.message}
              </p>
            )}
          </div>

          <div>
  <label
    htmlFor="doc_phone"
    className="block text-xs font-medium text-slate-700 dark:text-slate-300"
  >
    Phone Number <span className="text-rose-500">*</span>
  </label>
  <input
    id="doc_phone"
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
        </div>
      </div>

      {/* Section 2: Clinical Profile & Department */}
      <div className="border-t border-slate-200 pt-6 dark:border-[#1E323D]">
        <h2 className="text-xs font-bold uppercase tracking-widest text-teal-600 dark:text-teal-400">
          2. Clinical Profile &amp; Department Assignment
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {departments.length > 0 && (
            <div>
              <label
                htmlFor="department_id"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Department
              </label>
              <select id="department_id" {...register('department_id')} className={INPUT_CLASS}>
                <option value="">Select department...</option>
                {departments.map((dept) => (
                  <option key={dept.id} value={dept.id}>
                    {dept.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          {specializations.length > 0 && (
            <div>
              <label
                htmlFor="specialization_id"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Master Specialization
              </label>
              <select
                id="specialization_id"
                {...register('specialization_id', {
                  onChange: (e) => {
                    const selected = specializations.find(
                      (s) => String(s.id) === e.target.value,
                    );
                    if (selected) {
                      setValue('specialization', selected.name, { shouldValidate: true });
                    }
                  },
                })}
                className={INPUT_CLASS}
              >
                <option value="">Choose from catalog...</option>
                {specializations.map((spec) => (
                  <option key={spec.id} value={spec.id}>
                    {spec.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label
              htmlFor="specialization"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Specialization Title <span className="text-rose-500">*</span>
            </label>
            <input
              id="specialization"
              type="text"
              placeholder="e.g. Cardiology"
              {...register('specialization')}
              className={INPUT_CLASS}
            />
            {errors.specialization && (
              <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                {errors.specialization.message}
              </p>
            )}
          </div>

          <div>
  <label
    htmlFor="license_number"
    className="block text-xs font-medium text-slate-700 dark:text-slate-300"
  >
    Medical License / PMDC No. <span className="text-rose-500">*</span>
  </label>
  <input
    id="license_number"
    type="text"
    placeholder="e.g. PMDC-49102-P"
    {...register('license_number')}
    className={`${INPUT_CLASS} font-mono`}
  />
  {errors.license_number && (
    <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
      {errors.license_number.message}
    </p>
  )}
</div>

          <div>
            <label
              htmlFor="qualification"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Qualifications
            </label>
            <input
              id="qualification"
              type="text"
              placeholder="e.g. MBBS, FCPS"
              {...register('qualification')}
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <label
              htmlFor="experience_years"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Experience (Years)
            </label>
            <input
              id="experience_years"
              type="number"
              min={0}
              {...register('experience_years', { valueAsNumber: true })}
              className={`${INPUT_CLASS} font-mono`}
            />
            {errors.experience_years && (
              <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                {errors.experience_years.message}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Section 3: Fee, Slot Duration & Bio */}
      <div className="border-t border-slate-200 pt-6 dark:border-[#1E323D]">
        <h2 className="text-xs font-bold uppercase tracking-widest text-teal-600 dark:text-teal-400">
          3. Consultation Fee &amp; Scheduling Defaults
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label
              htmlFor="consultation_fee"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Consultation Fee <span className="text-rose-500">*</span>
            </label>
            <input
              id="consultation_fee"
              type="number"
              min={0}
              step="0.01"
              {...register('consultation_fee', { valueAsNumber: true })}
              className={`${INPUT_CLASS} font-mono`}
            />
            {errors.consultation_fee && (
              <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                {errors.consultation_fee.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="slot_duration_minutes"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Default Slot Duration (Mins) <span className="text-rose-500">*</span>
            </label>
            <input
              id="slot_duration_minutes"
              type="number"
              min={5}
              max={120}
              step={5}
              {...register('slot_duration_minutes', { valueAsNumber: true })}
              className={`${INPUT_CLASS} font-mono`}
            />
            {errors.slot_duration_minutes && (
              <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                {errors.slot_duration_minutes.message}
              </p>
            )}
          </div>

          <div className="flex items-end pb-2">
            <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm font-medium text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                {...register('is_active')}
                className="h-4 w-4 rounded border-slate-300 text-teal-600 focus:ring-teal-500"
              />
              Active for Appointment Booking
            </label>
          </div>

          <div className="sm:col-span-3">
            <label
              htmlFor="bio"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Clinical Bio / Summary
            </label>
            <textarea
              id="bio"
              rows={2}
              placeholder="Brief overview of clinical focus areas"
              {...register('bio')}
              className={INPUT_CLASS}
            />
          </div>
        </div>
      </div>

      {/* Footer */}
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