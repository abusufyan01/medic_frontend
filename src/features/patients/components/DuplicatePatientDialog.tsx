import { AlertTriangle, ArrowUpRight, Calendar, Phone, UserCheck } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { getPatientDisplayName, type PatientRecord } from '@/api/patients';

interface DuplicatePatientDialogProps {
  isOpen: boolean;
  duplicates: PatientRecord[];
  isSubmitting: boolean;
  onClose: () => void;
  onSelectExisting: (patient: PatientRecord) => void;
  onConfirmCreateAnyway: () => void;
}

export function DuplicatePatientDialog({
  isOpen,
  duplicates,
  isSubmitting,
  onClose,
  onSelectExisting,
  onConfirmCreateAnyway,
}: DuplicatePatientDialogProps) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Potential Duplicate Patient Found"
      description="Existing patient records match the name, date of birth, phone number, or national ID you entered. Review before creating a new record."
      footer={
        <>
          <Button type="button" variant="secondary" onClick={onClose} disabled={isSubmitting}>
            Go Back &amp; Edit
          </Button>
          <Button
            type="button"
            variant="primary"
            isLoading={isSubmitting}
            onClick={onConfirmCreateAnyway}
          >
            Register as New Patient Anyway
          </Button>
        </>
      }
    >
      <div className="space-y-3">
        <div className="flex items-start gap-2.5 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-800 dark:text-amber-200">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
          <span>
            To prevent fragmented medical records, select an existing patient profile below if this
            is the same individual.
          </span>
        </div>

        <div className="max-h-64 space-y-2.5 overflow-y-auto pr-1">
          {duplicates.map((dup) => (
            <div
              key={dup.id}
              className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 sm:flex-row sm:items-center dark:border-[#1E323D] dark:bg-[#0D181F]"
            >
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold text-teal-600 dark:text-teal-400">
                    {dup.patient_number}
                  </span>
                  <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                    {getPatientDisplayName(dup)}
                  </p>
                  <Badge tone="neutral">{dup.gender}</Badge>
                </div>

                <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" />
                    DOB: {dup.date_of_birth}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Phone className="h-3.5 w-3.5" />
                    {dup.phone}
                  </span>
                  {dup.national_id && <span className="font-mono">ID: {dup.national_id}</span>}
                </div>
              </div>

              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => onSelectExisting(dup)}
              >
                <UserCheck className="h-3.5 w-3.5" />
                Open Existing
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Button>
            </div>
          ))}
        </div>
      </div>
    </Modal>
  );
}