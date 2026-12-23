import { useState } from 'react';
import { AlertCircle, AlertTriangle } from 'lucide-react';
import { getInvoiceNumber, type InvoiceRecord } from '@/api/billing';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';

interface CancelInvoiceModalProps {
  invoice: InvoiceRecord | null;
  isSubmitting: boolean;
  errorMessage: string | null;
  onClose: () => void;
  onConfirm: (reason: string) => void;
}

export function CancelInvoiceModal({
  invoice,
  isSubmitting,
  errorMessage,
  onClose,
  onConfirm,
}: CancelInvoiceModalProps) {
  const [reason, setReason] = useState('');

  if (!invoice) return null;

  return (
    <Modal
      isOpen={Boolean(invoice)}
      onClose={onClose}
      title={`Cancel ${getInvoiceNumber(invoice)}`}
      description="Cancelling an invoice permanently voids its unpaid balance and locks all line items."
      footer={
        <>
          <Button type="button" variant="secondary" onClick={onClose} disabled={isSubmitting}>
            Keep Invoice
          </Button>
          <Button
            type="button"
            variant="danger"
            isLoading={isSubmitting}
            onClick={() => onConfirm(reason.trim())}
          >
            Confirm Cancellation
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        {errorMessage && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-lg border border-rose-500/40 bg-rose-500/15 p-3 text-xs text-rose-800 dark:text-rose-200"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
            <span>{errorMessage}</span>
          </div>
        )}

        <div className="flex items-start gap-2.5 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-800 dark:text-amber-200">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
          <span>
            Invoices with recorded payments cannot be cancelled directly—process a refund first if
            funds were already collected.
          </span>
        </div>

        <div>
          <label
            htmlFor="cancel_invoice_reason"
            className="block text-xs font-medium text-slate-700 dark:text-slate-300"
          >
            Cancellation Reason
          </label>
          <textarea
            id="cancel_invoice_reason"
            rows={2}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="e.g. Duplicate draft created in error"
            className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-teal-500 focus:outline-none dark:border-[#1E323D] dark:bg-[#13222B] dark:text-slate-100"
          />
        </div>
      </div>
    </Modal>
  );
}