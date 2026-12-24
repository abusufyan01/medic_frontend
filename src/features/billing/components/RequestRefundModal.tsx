import { useState, type FormEvent } from 'react';
import { AlertCircle, RotateCcw } from 'lucide-react';
import type { InvoicePaymentSummary } from '@/api/billing';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';

export interface RequestRefundModalProps {
  payment: InvoicePaymentSummary | null;
  currency: string;
  isSubmitting: boolean;
  serverErrorMessage: string | null;
  onClose: () => void;
  onSubmitRefund: (payload: { payment_id: number; amount: number; reason: string }) => void;
}

const INPUT_CLASS =
  'mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-teal-500 focus:outline-none dark:border-[#1E323D] dark:bg-[#13222B] dark:text-slate-100';

export function RequestRefundModal({
  payment,
  currency,
  isSubmitting,
  serverErrorMessage,
  onClose,
  onSubmitRefund,
}: RequestRefundModalProps) {
  const maxRefundable = payment ? Number(payment.amount ?? 0) : 0;
  const [amount, setAmount] = useState(() => (payment ? String(Number(payment.amount ?? 0)) : ''));
  const [reason, setReason] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);

  if (!payment) return null;

  const receiptNo = payment.payment_number ?? `PAY-${payment.id}`;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const numeric = Number(amount);
    if (!Number.isFinite(numeric) || numeric <= 0) {
      setLocalError('Refund amount must be greater than zero.');
      return;
    }
    if (numeric > maxRefundable + 0.001) {
      setLocalError(`Refund amount cannot exceed original payment (${currency} ${maxRefundable}).`);
      return;
    }
    if (reason.trim().length < 3) {
      setLocalError('Please enter a clear reason for the refund request.');
      return;
    }

    setLocalError(null);
    onSubmitRefund({
      payment_id: payment.id,
      amount: numeric,
      reason: reason.trim(),
    });
  };

  return (
    <Modal
      isOpen={Boolean(payment)}
      onClose={onClose}
      title={`Request Refund — ${receiptNo}`}
      description="Refund requests are queued for Admin / Finance approval before disbursement."
      footer={
        <>
          <Button type="button" variant="secondary" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" form="request-refund-form" isLoading={isSubmitting}>
            <RotateCcw className="h-4 w-4" />
            Submit Refund Request
          </Button>
        </>
      }
    >
      <form id="request-refund-form" onSubmit={handleSubmit} className="space-y-4" noValidate>
        {(localError || serverErrorMessage) && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-700 dark:text-rose-300"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
            <span>{localError ?? serverErrorMessage}</span>
          </div>
        )}

        <div>
          <label
            htmlFor="refund_amount"
            className="block text-xs font-medium text-slate-700 dark:text-slate-300"
          >
            Refund Amount ({currency}) — Max {currency} {maxRefundable.toLocaleString()}
          </label>
          <input
            id="refund_amount"
            type="number"
            min={0.01}
            max={maxRefundable}
            step="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className={`${INPUT_CLASS} font-mono`}
          />
        </div>

        <div>
          <label
            htmlFor="refund_reason"
            className="block text-xs font-medium text-slate-700 dark:text-slate-300"
          >
            Reason for Refund <span className="text-rose-500">*</span>
          </label>
          <textarea
            id="refund_reason"
            rows={3}
            placeholder="e.g. Cancelled diagnostic test prior to sample collection"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className={INPUT_CLASS}
          />
        </div>
      </form>
    </Modal>
  );
}