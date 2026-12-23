import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createDoctor,
  fetchDepartments,
  fetchSpecializations,
  getDoctorDisplayName,
} from '@/api/doctors';
import { NormalizedApiError } from '@/api/client';
import type { DoctorFormValues } from '@/features/doctors/schemas/doctorSchema';
import { PageHeader } from '@/components/layout/PageHeader';
import { DoctorForm } from '@/features/doctors/components/DoctorForm';
import { useToast } from '@/app/toast/toastStore';

export function AdminDoctorCreatePage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [bannerMessage, setBannerMessage] = useState<string | null>(null);

  const { data: departments = [] } = useQuery({
    queryKey: ['departments'],
    queryFn: fetchDepartments,
  });

  const { data: specializations = [] } = useQuery({
    queryKey: ['specializations'],
    queryFn: fetchSpecializations,
  });

  const createMutation = useMutation({
    mutationFn: (values: DoctorFormValues) =>
      createDoctor({
        name: values.name,
        email: values.email,
        password: values.password!,
        department_id: values.department_id ? Number(values.department_id) : null,
        specialization_id: values.specialization_id ? Number(values.specialization_id) : null,
        specialization: values.specialization,
        phone: values.phone,
license_number: values.license_number,
        qualification: values.qualification || null,
        experience_years: values.experience_years,
        consultation_fee: values.consultation_fee,
        slot_duration_minutes: values.slot_duration_minutes,
        bio: values.bio || null,
        is_active: values.is_active,
      }),
    onSuccess: (created) => {
      toast({
        variant: 'success',
        title: 'Doctor added',
        description: `${getDoctorDisplayName(created)} has been registered.`,
      });
      void queryClient.invalidateQueries({ queryKey: ['doctors'] });
      navigate('/admin/doctors');
    },
    onError: (err) => {
      if (err instanceof NormalizedApiError && err.status !== 422) {
        setBannerMessage(err.message);
      }
    },
  });

  return (
    <div>
      <PageHeader
        eyebrow="Admin · Clinical Staff"
        title="Add New Doctor"
        subtitle="Provision a doctor login account and configure their specialization, fee, and slot duration."
      />

      <DoctorForm
        mode="create"
        departments={departments}
        specializations={specializations}
        submitLabel="Create Doctor Profile"
        isSubmitting={createMutation.isPending}
        serverError={createMutation.error}
        bannerMessage={bannerMessage}
        onCancel={() => navigate('/admin/doctors')}
        onSubmitValues={(vals) => {
          setBannerMessage(null);
          createMutation.mutate(vals);
        }}
      />
    </div>
  );
}