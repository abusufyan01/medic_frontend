import { AlertTriangle } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { getPatientDisplayName, type PatientRecord } from '@/api/patients';

interface DeactivatePatientModalProps {
  patient: PatientRecord | null;
  isSubmitting: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export function DeactivatePatientModal({
  patient,
  isSubmitting,
  onClose,
  onConfirm,
}: DeactivatePatientModalProps) {
  if (!patient) return null;

  return (
    <Modal
      isOpen={Boolean(patient)}
      onClose={onClose}
      title="Deactivate Patient Record"
      description="Deactivating a patient preserves historical clinical and billing audit trails while preventing new appointments or admissions."
      footer={
        <>
          <Button type="button" variant="secondary" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button
            type="button"
            variant="danger"
            isLoading={isSubmitting}
            onClick={onConfirm}
          >
            Confirm Deactivation
          </Button>
        </>
      }
    >
      <div className="space-y-3">
        <div className="flex items-start gap-2.5 rounded-lg border border-rose-500/30 bg-rose-500/10 p-3.5 text-xs text-rose-800 dark:text-rose-200">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
          <div>
            <p className="font-semibold">
              You are about to deactivate {getPatientDisplayName(patient)} ({patient.patient_number}
              ).
            </p>
            <p className="mt-1">
              This action will be recorded in the hospital audit log. Are you sure you want to
              proceed?
            </p>
          </div>
        </div>
      </div>
    </Modal>
  );
}