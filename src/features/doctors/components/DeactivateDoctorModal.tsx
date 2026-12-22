import { AlertCircle, AlertTriangle } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import {
  getDoctorDisplayName,
  getDoctorSpecializationName,
  type DoctorRecord,
} from '@/api/doctors';
interface DeactivateDoctorModalProps {
  doctor: DoctorRecord | null;
  isSubmitting: boolean;
  errorMessage: string | null;
  onClose: () => void;
  onConfirm: () => void;
}

export function DeactivateDoctorModal({
  doctor,
  isSubmitting,
  errorMessage,
  onClose,
  onConfirm,
}: DeactivateDoctorModalProps) {
  if (!doctor) return null;

  return (
    <Modal
      isOpen={Boolean(doctor)}
      onClose={onClose}
      title="Deactivate Doctor Profile"
      description="Deactivating a doctor removes them from public appointment booking while retaining historical consultation and prescription records."
      footer={
        <>
          <Button type="button" variant="secondary" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="button" variant="danger" isLoading={isSubmitting} onClick={onConfirm}>
            Confirm Deactivation
          </Button>
        </>
      }
    >
      <div className="space-y-3">
        {errorMessage && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-lg border border-rose-500/40 bg-rose-500/15 p-3.5 text-xs font-medium text-rose-800 dark:text-rose-200"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
            <span>{errorMessage}</span>
          </div>
        )}

        <div className="flex items-start gap-2.5 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3.5 text-xs text-amber-800 dark:text-amber-200">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
          <div>
            <p className="font-semibold">
  Deactivate {getDoctorDisplayName(doctor)} ({getDoctorSpecializationName(doctor) || 'General'})?
</p>
            <p className="mt-1">
              If this doctor still has upcoming scheduled appointments or active inpatients, the
              server will block deactivation until they are reassigned or closed.
            </p>
          </div>
        </div>
      </div>
    </Modal>
  );
}