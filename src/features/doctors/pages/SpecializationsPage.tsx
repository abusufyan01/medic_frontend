import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Edit2, Plus, Trash2 } from 'lucide-react';
import {
  createSpecialization,
  deleteSpecialization,
  fetchDepartments,
  fetchSpecializations,
  updateSpecialization,
  type SpecializationRecord,
} from '@/api/doctors';
import { NormalizedApiError } from '@/api/client';
import {
  specializationSchema,
  type SpecializationFormValues,
} from '@/features/doctors/schemas/doctorSchema';
import { PageHeader } from '@/components/layout/PageHeader';
import { DoctorSubNav } from '@/features/doctors/components/DoctorSubNav';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { LoadingState } from '@/components/ui/LoadingState';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { useToast } from '@/app/toast/toastStore';
import { applyServerFieldErrors } from '@/utils/formErrors';

const INPUT_CLASS =
  'mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-teal-500 focus:outline-none dark:border-[#1E323D] dark:bg-[#13222B] dark:text-slate-100';

export function SpecializationsPage() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<SpecializationRecord | null>(null);

  const { data: specializations = [], isLoading, isError, error, refetch } = useQuery({
    queryKey: ['specializations'],
    queryFn: fetchSpecializations,
  });

  const { data: departments = [] } = useQuery({
    queryKey: ['departments'],
    queryFn: fetchDepartments,
  });

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<SpecializationFormValues>({
    resolver: zodResolver(specializationSchema),
    defaultValues: { name: '', department_id: '', description: '', is_active: true },
  });

  const openCreate = () => {
    setEditing(null);
    reset({ name: '', department_id: '', description: '', is_active: true });
    setModalOpen(true);
  };

  const openEdit = (spec: SpecializationRecord) => {
    setEditing(spec);
    reset({
      name: spec.name,
      department_id: spec.department_id ? String(spec.department_id) : '',
      description: spec.description ?? '',
      is_active: spec.is_active !== false,
    });
    setModalOpen(true);
  };

  const saveMutation = useMutation({
    mutationFn: (values: SpecializationFormValues) =>
      editing
        ? updateSpecialization(editing.id, {
            name: values.name,
            department_id: values.department_id ? Number(values.department_id) : null,
            description: values.description || null,
            is_active: values.is_active,
          })
        : createSpecialization({
            name: values.name,
            department_id: values.department_id ? Number(values.department_id) : null,
            description: values.description || null,
            is_active: values.is_active,
          }),
    onSuccess: () => {
      toast({
        variant: 'success',
        title: editing ? 'Specialization updated' : 'Specialization created',
      });
      setModalOpen(false);
      void queryClient.invalidateQueries({ queryKey: ['specializations'] });
    },
    onError: (err) => applyServerFieldErrors(err, setError),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => deleteSpecialization(id),
    onSuccess: () => {
      toast({ variant: 'success', title: 'Specialization deleted' });
      void queryClient.invalidateQueries({ queryKey: ['specializations'] });
    },
    onError: (err) => {
      toast({
        variant: 'error',
        title: 'Cannot delete specialization',
        description: err instanceof NormalizedApiError ? err.message : 'Specialization is in use.',
      });
    },
  });

  return (
    <div>
      <PageHeader
        eyebrow="Admin · Master Data"
        title="Medical Specializations"
        subtitle="Maintain standardized clinical specializations used across doctor profiles and patient search filters."
        actions={
          <Button onClick={openCreate}>
            <Plus className="h-4 w-4" />
            New Specialization
          </Button>
        }
      />

      <DoctorSubNav />

      {isLoading ? (
        <LoadingState message="Loading specializations..." />
      ) : isError ? (
        <ErrorState
          title="Failed to load specializations"
          error={error}
          onRetry={() => void refetch()}
        />
      ) : specializations.length === 0 ? (
        <EmptyState
          title="No specializations configured"
          description="Create clinical specializations such as Interventional Cardiology, Dermatology, or Orthopedics."
          action={
            <Button onClick={openCreate}>
              <Plus className="h-4 w-4" />
              New Specialization
            </Button>
          }
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-[#1E323D] dark:bg-[#111E26]">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm dark:divide-[#1E323D]">
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:bg-[#0D181F] dark:text-slate-400">
              <tr>
                <th className="px-5 py-3.5">Specialization</th>
                <th className="px-5 py-3.5">Department</th>
                <th className="px-5 py-3.5">Description</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-[#1E323D]">
              {specializations.map((spec) => (
                <tr key={spec.id}>
                  <td className="px-5 py-3.5 font-semibold text-slate-900 dark:text-white">
                    {spec.name}
                  </td>
                  <td className="px-5 py-3.5 text-xs text-slate-600 dark:text-slate-300">
                    {spec.department?.name ?? '—'}
                  </td>
                  <td className="px-5 py-3.5 text-xs text-slate-500 dark:text-slate-400">
                    {spec.description || '—'}
                  </td>
                  <td className="px-5 py-3.5">
                    <Badge tone={spec.is_active !== false ? 'emerald' : 'neutral'}>
                      {spec.is_active !== false ? 'Active' : 'Inactive'}
                    </Badge>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <div className="inline-flex items-center gap-2">
                      <Button variant="secondary" size="sm" onClick={() => openEdit(spec)}>
                        <Edit2 className="h-3.5 w-3.5" />
                        Edit
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => deleteMutation.mutate(spec.id)}
                      >
                        <Trash2 className="h-3.5 w-3.5 text-rose-500" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Specialization' : 'Create Specialization'}
        footer={
          <>
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button
              type="submit"
              form="specialization-form"
              isLoading={saveMutation.isPending}
            >
              {editing ? 'Save Changes' : 'Create Specialization'}
            </Button>
          </>
        }
      >
        <form
          id="specialization-form"
          onSubmit={handleSubmit((vals) => saveMutation.mutate(vals))}
          className="space-y-4"
        >
          <div>
            <label
              htmlFor="spec_name"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Specialization Name <span className="text-rose-500">*</span>
            </label>
            <input id="spec_name" type="text" {...register('name')} className={INPUT_CLASS} />
            {errors.name && (
              <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{errors.name.message}</p>
            )}
          </div>

          {departments.length > 0 && (
            <div>
              <label
                htmlFor="spec_dept"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Parent Department
              </label>
              <select id="spec_dept" {...register('department_id')} className={INPUT_CLASS}>
                <option value="">None / General</option>
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label
              htmlFor="spec_desc"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Description
            </label>
            <textarea id="spec_desc" rows={2} {...register('description')} className={INPUT_CLASS} />
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
            <input type="checkbox" {...register('is_active')} className="rounded text-teal-600" />
            Active specialization
          </label>
        </form>
      </Modal>
    </div>
  );
}