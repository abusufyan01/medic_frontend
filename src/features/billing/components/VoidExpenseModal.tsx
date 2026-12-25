import { useState, type FormEvent } from 'react';
import { AlertCircle, Ban } from 'lucide-react';
import { getExpenseNumber, type ExpenseRecord } from '@/api/billing';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';

interface VoidExpenseModalProps {
  expense: ExpenseRecord | null;
  currency: string;
  isSubmitting: boolean;
  serverErrorMessage: string | null;
  onClose: () => void;
  onConfirmVoid: (reason: string) => void;
}

export function VoidExpenseModal({
  expense,
  currency,
  isSubmitting,
  serverErrorMessage,
  onClose,
  onConfirmVoid,
}: VoidExpenseModalProps) {
  const [reason, setReason] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);

  if (!expense) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (reason.trim().length < 3) {
      setLocalError('Please provide a clear reason for voiding this expense.');
      return;
    }
    setLocalError(null);
    onConfirmVoid(reason.trim());
  };

  return (
    <Modal
      isOpen={Boolean(expense)}
      onClose={onClose}
      title={`Void Expense — ${getExpenseNumber(expense)}`}
      description={`Amount: ${currency} ${Number(expense.amount ?? 0).toLocaleString()} · ${expense.description}`}
      footer={
        <>
          <Button type="button" variant="secondary" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" form="void-expense-form" variant="danger" isLoading={isSubmitting}>
            <Ban className="h-4 w-4" />
            Confirm Void
          </Button>
        </>
      }
    >
      <form id="void-expense-form" onSubmit={handleSubmit} className="space-y-4">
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
            htmlFor="void_expense_reason"
            className="block text-xs font-medium text-slate-700 dark:text-slate-300"
          >
            Void Reason <span className="text-rose-500">*</span>
          </label>
          <textarea
            id="void_expense_reason"
            rows={2}
            placeholder="e.g. Entered twice under different voucher numbers"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-teal-500 focus:outline-none dark:border-[#1E323D] dark:bg-[#13222B] dark:text-slate-100"
          />
        </div>
      </form>
    </Modal>
  );
}