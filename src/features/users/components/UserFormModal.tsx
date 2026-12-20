import { useEffect, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import {
  createUserSchema,
  editUserSchema,
  type CreateUserFormValues,
  type EditUserFormValues,
} from '@/features/users/schemas/userSchemas';
import {
  assignUserRoles,
  createUser,
  normalizeRoleNames,
  updateUser,
  type SystemUser,
} from '@/api/users';
import { applyServerFieldErrors } from '@/utils/formErrors';
import { useToast } from '@/app/toast/toastStore';
import type { Role } from '@/types/api';

const AVAILABLE_ROLES: Array<{ value: Role; label: string; desc: string }> = [
  { value: 'admin', label: 'Admin', desc: 'Full system & master data control' },
  { value: 'receptionist', label: 'Receptionist', desc: 'Patients, booking, check-in, admissions' },
  { value: 'doctor', label: 'Doctor', desc: 'Consultations, prescriptions, clinical records' },
  { value: 'accountant', label: 'Accountant', desc: 'Invoices, payments, refunds, expenses' },
  { value: 'patient', label: 'Patient', desc: 'Self-service portal access' },
];

interface UserFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingUser: SystemUser | null;
  onSuccess: () => void;
}

export function UserFormModal({ isOpen, onClose, editingUser, onSuccess }: UserFormModalProps) {
  const { toast } = useToast();
  const [formBannerError, setFormBannerError] = useState<string | null>(null);
  const isEdit = Boolean(editingUser);

  const {
    register,
    handleSubmit,
    reset,
    control,
    setValue,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<EditUserFormValues>({
    resolver: zodResolver(isEdit ? editUserSchema : createUserSchema),
    mode: 'onBlur',
    defaultValues: {
      name: '',
      email: '',
      password: '',
      roles: ['receptionist'],
    },
  });

  useEffect(() => {
    if (isOpen) {
      if (editingUser) {
        reset({
          name: editingUser.name,
          email: editingUser.email,
          password: '',
          roles: normalizeRoleNames(editingUser.roles),
        });
      } else {
        reset({
          name: '',
          email: '',
          password: '',
          roles: ['receptionist'],
        });
      }
    }
  }, [isOpen, editingUser, reset]);

  const handleClose = () => {
    setFormBannerError(null);
    onClose();
  };

  const watchedRoles = useWatch({ control, name: 'roles' });
  const selectedRoles = watchedRoles ?? [];

  const handleToggleRole = (role: Role) => {
    const exists = selectedRoles.includes(role);
    const updated = exists ? selectedRoles.filter((r) => r !== role) : [...selectedRoles, role];
    setValue('roles', updated, { shouldValidate: true });
  };

  const onSubmit = async (values: EditUserFormValues) => {
    setFormBannerError(null);
    try {
      if (editingUser) {
        await updateUser(editingUser.id, {
          name: values.name,
          email: values.email,
          ...(values.password ? { password: values.password } : {}),
        });
        await assignUserRoles(editingUser.id, values.roles);
        toast({
          variant: 'success',
          title: 'User updated',
          description: `${values.name}'s profile and role assignments were saved.`,
        });
      } else {
        await createUser(values as CreateUserFormValues);
        toast({
          variant: 'success',
          title: 'User created',
          description: `Account created for ${values.name}.`,
        });
      }
      onSuccess();
      onClose();
    } catch (err) {
      const msg = applyServerFieldErrors(err, setError);
      setFormBannerError(msg);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={isEdit ? `Edit User · ${editingUser?.name}` : 'Create System User'}
      description={
        isEdit
          ? 'Update account details, reset password, or modify assigned roles.'
          : 'Note: Doctor accounts must be created via Admin > Doctors so a doctor profile is linked (BR-USR-01).'
      }
      footer={
        <>
          <Button type="button" variant="secondary" onClick={handleClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" form="user-form" isLoading={isSubmitting}>
            {isEdit ? 'Save Changes' : 'Create User'}
          </Button>
        </>
      }
    >
      {formBannerError && (
        <div
          role="alert"
          className="mb-4 flex items-start gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-700 dark:text-rose-300"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
          <span>{formBannerError}</span>
        </div>
      )}

      <form id="user-form" onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <div>
          <label
            htmlFor="user_name"
            className="block text-xs font-medium text-slate-700 dark:text-slate-300"
          >
            Full Name
          </label>
          <input
            id="user_name"
            type="text"
            {...register('name')}
            className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20 dark:border-[#1E323D] dark:bg-[#13222B] dark:text-slate-100"
          />
          {errors.name && (
            <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{errors.name.message}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="user_email"
            className="block text-xs font-medium text-slate-700 dark:text-slate-300"
          >
            Email Address
          </label>
          <input
            id="user_email"
            type="email"
            {...register('email')}
            className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20 dark:border-[#1E323D] dark:bg-[#13222B] dark:text-slate-100"
          />
          {errors.email && (
            <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{errors.email.message}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="user_password"
            className="block text-xs font-medium text-slate-700 dark:text-slate-300"
          >
            {isEdit ? 'Reset Password (leave blank to keep current)' : 'Temporary Password'}
          </label>
          <input
            id="user_password"
            type="password"
            placeholder="Minimum 10 characters"
            {...register('password')}
            className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20 dark:border-[#1E323D] dark:bg-[#13222B] dark:text-slate-100"
          />
          {errors.password && (
            <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
              {errors.password.message}
            </p>
          )}
        </div>

        <div>
          <span className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            Assigned Roles
          </span>
          <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {AVAILABLE_ROLES.map((item) => {
              const checked = selectedRoles.includes(item.value);
              return (
                <label
                  key={item.value}
                  className={`flex cursor-pointer items-start gap-2.5 rounded-lg border p-2.5 text-xs transition ${
                    checked
                      ? 'border-teal-500/40 bg-teal-500/10 text-slate-900 dark:text-white'
                      : 'border-slate-200 bg-slate-50/60 text-slate-600 dark:border-[#1E323D] dark:bg-[#0D181F] dark:text-slate-400'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => handleToggleRole(item.value)}
                    className="mt-0.5 rounded border-slate-300 text-teal-600 focus:ring-teal-500"
                  />
                  <div>
                    <p className="font-semibold">{item.label}</p>
                    <p className="text-[11px] opacity-80">{item.desc}</p>
                  </div>
                </label>
              );
            })}
          </div>
          {errors.roles && (
            <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{errors.roles.message}</p>
          )}
        </div>
      </form>
    </Modal>
  );
}