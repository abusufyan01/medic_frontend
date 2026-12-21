import { useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { fetchPatient, getPatientDisplayName, updatePatient } from '@/api/patients';
import { NormalizedApiError } from '@/api/client';
import type { PatientFormValues } from '@/features/patients/schemas/patientSchema';
import { PageHeader } from '@/components/layout/PageHeader';
import { LoadingState } from '@/components/ui/LoadingState';
import { ErrorState } from '@/components/ui/ErrorState';
import { PatientForm } from '@/features/patients/components/PatientForm';
import { useToast } from '@/app/toast/toastStore';

export function PatientEditPage() {
  const { id } = useParams<{ id: string }>();
  const patientId = Number(id);
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const basePath = location.pathname.startsWith('/admin') ? '/admin/patients' : '/reception/patients';
  const [bannerMessage, setBannerMessage] = useState<string | null>(null);

  const { data: patient, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['patients', patientId],
    queryFn: () => fetchPatient(patientId),
    enabled: Number.isFinite(patientId) && patientId > 0,
  });

  const updateMutation = useMutation({
    mutationFn: (values: PatientFormValues) =>
      updatePatient(patientId, {
        name: values.name,
        date_of_birth: values.date_of_birth,
        gender: values.gender,
        blood_group: values.blood_group || null,
        phone: values.phone,
        email: values.email || null,
        national_id: values.national_id || null,
        address: values.address || null,
        city: values.city || null,
        guardian_name: values.guardian_name || null,
        guardian_phone: values.guardian_phone || null,
        emergency_contact_name: values.emergency_contact_name || null,
        emergency_contact_phone: values.emergency_contact_phone || null,
        emergency_contact_relation: values.emergency_contact_relation || null,
        allergies: values.allergies || null,
        chronic_conditions: values.chronic_conditions || null,
        notes: values.notes || null,
      }),
    onSuccess: (updated) => {
      toast({
        variant: 'success',
        title: 'Patient profile updated',
        description: `Saved changes for ${getPatientDisplayName(updated)} (${updated.patient_number}).`,
      });
      void queryClient.invalidateQueries({ queryKey: ['patients'] });
      navigate(basePath);
    },
    onError: (err) => {
      if (err instanceof NormalizedApiError && err.status !== 422) {
        setBannerMessage(err.message);
      }
    },
  });

  if (isLoading) return <LoadingState message="Loading patient profile..." />;
  if (isError || !patient) {
    return (
      <ErrorState
        title="Unable to load patient record"
        error={error}
        onRetry={() => void refetch()}
      />
    );
  }

  return (
    <div>
      <PageHeader
        eyebrow={`Patient Record · ${patient.patient_number}`}
        title={`Edit ${getPatientDisplayName(patient)}`}
        subtitle="Update patient contact details, emergency contacts, or clinical intake notes."
      />

      <PatientForm
        initialData={patient}
        submitLabel="Save Changes"
        isSubmitting={updateMutation.isPending}
        serverError={updateMutation.error}
        bannerMessage={bannerMessage}
        onCancel={() => navigate(basePath)}
        onSubmitValues={(vals) => {
          setBannerMessage(null);
          updateMutation.mutate(vals);
        }}
      />
    </div>
  );
}