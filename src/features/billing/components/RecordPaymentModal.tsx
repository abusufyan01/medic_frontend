import { useState, type FormEvent } from 'react';
import { AlertCircle, CreditCard, KeyRound } from 'lucide-react';
import {
  generateIdempotencyKey,
  getInvoiceBalance,
  getInvoiceNumber,
  type InvoiceRecord,
  type PaymentMethod,
} from '@/api/billing';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';

export interface RecordPaymentModalProps {
  invoice: InvoiceRecord | null;
  currency: string;
  isSubmitting: boolean;
  serverErrorMessage: string | null;
  onClose: () => void;
  onSubmitPayment: (payload: {
    amount: number;
    payment_method: PaymentMethod;
    reference_number?: string | null;
    notes?: string | null;
    idempotency_key: string;
  }) => void;
}

const INPUT_CLASS =
  'mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-teal-500 focus:outline-none dark:border-[#1E323D] dark:bg-[#13222B] dark:text-slate-100';

export function RecordPaymentModal({
  invoice,
  currency,
  isSubmitting,
  serverErrorMessage,
  onClose,
  onSubmitPayment,
}: RecordPaymentModalProps) {
  const balanceDue = invoice ? getInvoiceBalance(invoice) : 0;

  const [amount, setAmount] = useState<string>(() =>
    invoice ? String(getInvoiceBalance(invoice)) : '',
  );
  const [method, setMethod] = useState<PaymentMethod>('cash');
  const [reference, setReference] = useState('');
  const [notes, setNotes] = useState('');
  const [idempotencyKey] = useState<string>(() => generateIdempotencyKey());
  const [localError, setLocalError] = useState<string | null>(null);

  if (!invoice) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const numericAmount = Number(amount);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setLocalError('Payment amount must be greater than zero.');
      return;
    }
    if (numericAmount > balanceDue + 0.001) {
      setLocalError(`Payment cannot exceed remaining balance due (${currency} ${balanceDue}).`);
      return;
    }
    setLocalError(null);
    onSubmitPayment({
      amount: numericAmount,
      payment_method: method,
      reference_number: reference.trim() || null,
      notes: notes.trim() || null,
      idempotency_key: idempotencyKey,
    });
  };

  return (
    <Modal
      isOpen={Boolean(invoice)}
      onClose={onClose}
      title={`Record Payment — ${getInvoiceNumber(invoice)}`}
      description={`Remaining Balance Due: ${currency} ${balanceDue.toLocaleString()}`}
      footer={
        <>
          <Button type="button" variant="secondary" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" form="record-payment-form" isLoading={isSubmitting}>
            <CreditCard className="h-4 w-4" />
            Collect {currency} {Number(amount || 0).toLocaleString()}
          </Button>
        </>
      }
    >
      <form id="record-payment-form" onSubmit={handleSubmit} className="space-y-4" noValidate>
        {(localError || serverErrorMessage) && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-700 dark:text-rose-300"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
            <span>{localError ?? serverErrorMessage}</span>
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="pay_amount"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Payment Amount ({currency}) <span className="text-rose-500">*</span>
            </label>
            <input
              id="pay_amount"
              type="number"
              min={0.01}
              max={balanceDue}
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className={`${INPUT_CLASS} font-mono`}
            />
          </div>

          <div>
            <label
              htmlFor="pay_method"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Payment Method <span className="text-rose-500">*</span>
            </label>
            <select
              id="pay_method"
              value={method}
              onChange={(e) => setMethod(e.target.value)}
              className={INPUT_CLASS}
            >
              <option value="cash">Cash</option>
              <option value="card">Debit / Credit Card (POS)</option>
              <option value="bank_transfer">Bank Transfer / IBFT</option>
              <option value="online">Online Gateway</option>
            </select>
          </div>
        </div>

        <div>
          <label
            htmlFor="pay_reference"
            className="block text-xs font-medium text-slate-700 dark:text-slate-300"
          >
            Transaction / POS Reference (Optional)
          </label>
          <input
            id="pay_reference"
            type="text"
            placeholder="e.g. POS-88412 or IBFT Ref#"
            value={reference}
            onChange={(e) => setReference(e.target.value)}
            className={`${INPUT_CLASS} font-mono`}
          />
        </div>

        <div>
          <label
            htmlFor="pay_notes"
            className="block text-xs font-medium text-slate-700 dark:text-slate-300"
          >
            Receipt Note
          </label>
          <input
            id="pay_notes"
            type="text"
            placeholder="Optional cashier remark"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className={INPUT_CLASS}
          />
        </div>

        <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-[11px] text-slate-500 dark:border-[#1E323D] dark:bg-[#0D181F] dark:text-slate-400">
          <KeyRound className="h-3.5 w-3.5 shrink-0 text-teal-600 dark:text-teal-400" />
          <span className="truncate">Idempotency-Key: {idempotencyKey}</span>
        </div>
      </form>
    </Modal>
  );
}