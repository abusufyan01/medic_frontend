import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  checkDuplicatePatients,
  createPatient,
  extractDuplicateCandidatesFromError,
  getPatientDisplayName,
  type PatientRecord,
  type PatientUpsertPayload,
} from '@/api/patients';
import { NormalizedApiError } from '@/api/client';
import type { PatientFormValues } from '@/features/patients/schemas/patientSchema';
import { PageHeader } from '@/components/layout/PageHeader';
import { PatientForm } from '@/features/patients/components/PatientForm';
import { DuplicatePatientDialog } from '@/features/patients/components/DuplicatePatientDialog';
import { useToast } from '@/app/toast/toastStore';

function toPayload(values: PatientFormValues, forceCreate = false): PatientUpsertPayload {
  return {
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
    ...(forceCreate ? { force_create: true } : {}),
  };
}

export function PatientCreatePage() {
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const basePath = location.pathname.startsWith('/admin') ? '/admin/patients' : '/reception/patients';

  const [pendingValues, setPendingValues] = useState<PatientFormValues | null>(null);
  const [duplicates, setDuplicates] = useState<PatientRecord[]>([]);
  const [duplicateModalOpen, setDuplicateModalOpen] = useState(false);
  const [isCheckingDuplicates, setIsCheckingDuplicates] = useState(false);
  const [bannerMessage, setBannerMessage] = useState<string | null>(null);

  const createMutation = useMutation({
    mutationFn: (payload: PatientUpsertPayload) => createPatient(payload),
    onSuccess: (created) => {
      setDuplicateModalOpen(false);
      toast({
        variant: 'success',
        title: 'Patient registered',
        description: `${getPatientDisplayName(created)} assigned ${created.patient_number}.`,
      });
      void queryClient.invalidateQueries({ queryKey: ['patients'] });
      navigate(basePath);
    },
    onError: (err) => {
      const candidates = extractDuplicateCandidatesFromError(err);
      if (candidates.length > 0) {
        setDuplicates(candidates);
        setDuplicateModalOpen(true);
        return;
      }
      if (err instanceof NormalizedApiError) {
        setBannerMessage(err.message);
      }
    },
  });

  const handleFormSubmit = async (values: PatientFormValues) => {
    setBannerMessage(null);
    setPendingValues(values);
    setIsCheckingDuplicates(true);

    try {
      const dupCheck = await checkDuplicatePatients({
        name: values.name,
        date_of_birth: values.date_of_birth,
        phone: values.phone,
        national_id: values.national_id || null,
      });

      if (dupCheck.has_duplicates && dupCheck.duplicates.length > 0) {
        setDuplicates(dupCheck.duplicates);
        setDuplicateModalOpen(true);
        return;
      }

      await createMutation.mutateAsync(toPayload(values, false));
    } catch (err) {
      if (err instanceof NormalizedApiError && err.status !== 422) {
        setBannerMessage(err.message);
      }
    } finally {
      setIsCheckingDuplicates(false);
    }
  };

  const handleConfirmCreateAnyway = () => {
    if (!pendingValues) return;
    createMutation.mutate(toPayload(pendingValues, true));
  };

  return (
    <div>
      <PageHeader
        eyebrow="Patient Registration"
        title="Register New Patient"
        subtitle="Capture patient demographics, emergency contacts, and clinical background. A unique P-YYYY-NNNNNN number will be issued."
      />

      <PatientForm
        submitLabel="Register Patient"
        isSubmitting={isCheckingDuplicates || createMutation.isPending}
        serverError={createMutation.error}
        bannerMessage={bannerMessage}
        onCancel={() => navigate(basePath)}
        onSubmitValues={handleFormSubmit}
      />

      <DuplicatePatientDialog
        isOpen={duplicateModalOpen}
        duplicates={duplicates}
        isSubmitting={createMutation.isPending}
        onClose={() => setDuplicateModalOpen(false)}
        onSelectExisting={(existing) => {
          setDuplicateModalOpen(false);
          navigate(`${basePath}/${existing.id}/edit`);
        }}
        onConfirmCreateAnyway={handleConfirmCreateAnyway}
      />
    </div>
  );
}