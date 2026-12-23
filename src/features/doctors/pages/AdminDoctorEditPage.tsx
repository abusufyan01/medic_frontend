import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  fetchDepartments,
  fetchDoctor,
  fetchSpecializations,
  getDoctorDisplayName,
  updateDoctor,
} from '@/api/doctors';
import { NormalizedApiError } from '@/api/client';
import type { DoctorFormValues } from '@/features/doctors/schemas/doctorSchema';
import { PageHeader } from '@/components/layout/PageHeader';
import { LoadingState } from '@/components/ui/LoadingState';
import { ErrorState } from '@/components/ui/ErrorState';
import { DoctorForm } from '@/features/doctors/components/DoctorForm';
import { useToast } from '@/app/toast/toastStore';

export function AdminDoctorEditPage() {
  const { id } = useParams<{ id: string }>();
  const doctorId = Number(id);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [bannerMessage, setBannerMessage] = useState<string | null>(null);

  const { data: doctor, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['doctors', doctorId],
    queryFn: () => fetchDoctor(doctorId),
    enabled: Number.isFinite(doctorId) && doctorId > 0,
  });

  const { data: departments = [] } = useQuery({
    queryKey: ['departments'],
    queryFn: fetchDepartments,
  });

  const { data: specializations = [] } = useQuery({
    queryKey: ['specializations'],
    queryFn: fetchSpecializations,
  });

  const updateMutation = useMutation({
    mutationFn: (values: DoctorFormValues) =>
      updateDoctor(doctorId, {
        name: values.name,
        email: values.email,
        ...(values.password ? { password: values.password } : {}),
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
    onSuccess: (updated) => {
      toast({
        variant: 'success',
        title: 'Doctor profile updated',
        description: `Saved changes for ${getDoctorDisplayName(updated)}.`,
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

  if (isLoading) return <LoadingState message="Loading doctor profile..." />;
  if (isError || !doctor) {
    return (
      <ErrorState
        title="Unable to load doctor profile"
        error={error}
        onRetry={() => void refetch()}
      />
    );
  }

  return (
    <div>
      <PageHeader
        eyebrow="Admin · Clinical Staff"
        title={`Edit ${getDoctorDisplayName(doctor)}`}
        subtitle="Update user login details, specialization, consultation fee, or booking status."
      />

      <DoctorForm
        mode="edit"
        initialData={doctor}
        departments={departments}
        specializations={specializations}
        submitLabel="Save Doctor Changes"
        isSubmitting={updateMutation.isPending}
        serverError={updateMutation.error}
        bannerMessage={bannerMessage}
        onCancel={() => navigate('/admin/doctors')}
        onSubmitValues={(vals) => {
          setBannerMessage(null);
          updateMutation.mutate(vals);
        }}
      />
    </div>
  );
}