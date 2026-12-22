import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Edit2, Plus, Trash2 } from 'lucide-react';
import {
  createDepartment,
  deleteDepartment,
  fetchDepartments,
  updateDepartment,
  type DepartmentRecord,
} from '@/api/doctors';
import { NormalizedApiError } from '@/api/client';
import {
  departmentSchema,
  type DepartmentFormValues,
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

export function DepartmentsPage() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<DepartmentRecord | null>(null);

  const { data: departments = [], isLoading, isError, error, refetch } = useQuery({
    queryKey: ['departments'],
    queryFn: fetchDepartments,
  });

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<DepartmentFormValues>({
    resolver: zodResolver(departmentSchema),
    defaultValues: { name: '', code: '', description: '', is_active: true },
  });

  const openCreate = () => {
    setEditing(null);
    reset({ name: '', code: '', description: '', is_active: true });
    setModalOpen(true);
  };

  const openEdit = (dept: DepartmentRecord) => {
    setEditing(dept);
    reset({
      name: dept.name,
      code: dept.code ?? '',
      description: dept.description ?? '',
      is_active: dept.is_active !== false,
    });
    setModalOpen(true);
  };

  const saveMutation = useMutation({
    mutationFn: (values: DepartmentFormValues) =>
      editing
        ? updateDepartment(editing.id, {
            name: values.name,
            code: values.code || null,
            description: values.description || null,
            is_active: values.is_active,
          })
        : createDepartment({
            name: values.name,
            code: values.code || null,
            description: values.description || null,
            is_active: values.is_active,
          }),
    onSuccess: () => {
      toast({
        variant: 'success',
        title: editing ? 'Department updated' : 'Department created',
      });
      setModalOpen(false);
      void queryClient.invalidateQueries({ queryKey: ['departments'] });
    },
    onError: (err) => applyServerFieldErrors(err, setError),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => deleteDepartment(id),
    onSuccess: () => {
      toast({ variant: 'success', title: 'Department deleted' });
      void queryClient.invalidateQueries({ queryKey: ['departments'] });
    },
    onError: (err) => {
      toast({
        variant: 'error',
        title: 'Cannot delete department',
        description: err instanceof NormalizedApiError ? err.message : 'Department is in use.',
      });
    },
  });

  return (
    <div>
      <PageHeader
        eyebrow="Admin · Master Data"
        title="Hospital Departments"
        subtitle="Configure clinical departments for doctor assignments and outpatient routing."
        actions={
          <Button onClick={openCreate}>
            <Plus className="h-4 w-4" />
            New Department
          </Button>
        }
      />

      <DoctorSubNav />

      {isLoading ? (
        <LoadingState message="Loading departments..." />
      ) : isError ? (
        <ErrorState
          title="Failed to load departments"
          error={error}
          onRetry={() => void refetch()}
        />
      ) : departments.length === 0 ? (
        <EmptyState
          title="No departments configured"
          description="Add hospital departments such as Cardiology, Pediatrics, or General Surgery."
          action={
            <Button onClick={openCreate}>
              <Plus className="h-4 w-4" />
              New Department
            </Button>
          }
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-[#1E323D] dark:bg-[#111E26]">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm dark:divide-[#1E323D]">
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:bg-[#0D181F] dark:text-slate-400">
              <tr>
                <th className="px-5 py-3.5">Code</th>
                <th className="px-5 py-3.5">Department Name</th>
                <th className="px-5 py-3.5">Description</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-[#1E323D]">
              {departments.map((dept) => (
                <tr key={dept.id}>
                  <td className="px-5 py-3.5 font-mono text-xs font-semibold text-teal-600 dark:text-teal-400">
                    {dept.code || `DEPT-${dept.id}`}
                  </td>
                  <td className="px-5 py-3.5 font-semibold text-slate-900 dark:text-white">
                    {dept.name}
                  </td>
                  <td className="px-5 py-3.5 text-xs text-slate-500 dark:text-slate-400">
                    {dept.description || '—'}
                  </td>
                  <td className="px-5 py-3.5">
                    <Badge tone={dept.is_active !== false ? 'emerald' : 'neutral'}>
                      {dept.is_active !== false ? 'Active' : 'Inactive'}
                    </Badge>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <div className="inline-flex items-center gap-2">
                      <Button variant="secondary" size="sm" onClick={() => openEdit(dept)}>
                        <Edit2 className="h-3.5 w-3.5" />
                        Edit
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => deleteMutation.mutate(dept.id)}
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
        title={editing ? 'Edit Department' : 'Create Department'}
        footer={
          <>
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button
              type="submit"
              form="department-form"
              isLoading={saveMutation.isPending}
            >
              {editing ? 'Save Changes' : 'Create Department'}
            </Button>
          </>
        }
      >
        <form
          id="department-form"
          onSubmit={handleSubmit((vals) => saveMutation.mutate(vals))}
          className="space-y-4"
        >
          <div>
            <label
              htmlFor="dept_name"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Department Name <span className="text-rose-500">*</span>
            </label>
            <input id="dept_name" type="text" {...register('name')} className={INPUT_CLASS} />
            {errors.name && (
              <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{errors.name.message}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="dept_code"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Short Code
            </label>
            <input
              id="dept_code"
              type="text"
              placeholder="e.g. CARD"
              {...register('code')}
              className={`${INPUT_CLASS} font-mono uppercase`}
            />
          </div>

          <div>
            <label
              htmlFor="dept_desc"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Description
            </label>
            <textarea id="dept_desc" rows={2} {...register('description')} className={INPUT_CLASS} />
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
            <input type="checkbox" {...register('is_active')} className="rounded text-teal-600" />
            Active department
          </label>
        </form>
      </Modal>
    </div>
  );
}