import { useState, type FormEvent } from 'react';
import { AlertCircle, Paperclip, Save, X } from 'lucide-react';
import { EXPENSE_CATEGORIES } from '@/features/billing/schemas/expenseSchema';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';

interface ExpenseFormModalProps {
  isOpen: boolean;
  currency: string;
  isSubmitting: boolean;
  serverErrorMessage: string | null;
  onClose: () => void;
  onSubmitExpense: (payload: {
    category: string;
    vendor?: string | null;
    description: string;
    amount: number;
    expense_date: string;
    payment_method?: string | null;
    reference_number?: string | null;
    attachment?: File | null;
  }) => void;
}

const INPUT_CLASS =
  'mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-500 focus:outline-none dark:border-[#1E323D] dark:bg-[#13222B] dark:text-slate-100';

export function ExpenseFormModal({
  isOpen,
  currency,
  isSubmitting,
  serverErrorMessage,
  onClose,
  onSubmitExpense,
}: ExpenseFormModalProps) {
  const [category, setCategory] = useState('medical_supplies');
  const [vendor, setVendor] = useState('');
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [expenseDate, setExpenseDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [reference, setReference] = useState('');
  const [attachment, setAttachment] = useState<File | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);

  const resetForm = () => {
    setCategory('medical_supplies');
    setVendor('');
    setDescription('');
    setAmount('');
    setExpenseDate(new Date().toISOString().slice(0, 10));
    setPaymentMethod('cash');
    setReference('');
    setAttachment(null);
    setLocalError(null);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const numericAmount = Number(amount);
    if (!description.trim()) {
      setLocalError('Expense description is required.');
      return;
    }
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setLocalError('Expense amount must be greater than zero.');
      return;
    }
    if (!expenseDate) {
      setLocalError('Expense date is required.');
      return;
    }

    setLocalError(null);
    onSubmitExpense({
      category,
      vendor: vendor.trim() || null,
      description: description.trim(),
      amount: numericAmount,
      expense_date: expenseDate,
      payment_method: paymentMethod,
      reference_number: reference.trim() || null,
      attachment,
    });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Record Hospital Expense"
      description="Log an operational expense with an optional vendor receipt or invoice attachment (PDF/JPG/PNG)."
      footer={
        <>
          <Button type="button" variant="secondary" onClick={handleClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" form="create-expense-form" isLoading={isSubmitting}>
            <Save className="h-4 w-4" />
            Save Expense
          </Button>
        </>
      }
    >
      <form id="create-expense-form" onSubmit={handleSubmit} className="space-y-4" noValidate>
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
              htmlFor="exp_category"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Expense Category <span className="text-rose-500">*</span>
            </label>
            <select
              id="exp_category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className={INPUT_CLASS}
            >
              {EXPENSE_CATEGORIES.map((cat) => (
                <option key={cat.value} value={cat.value}>
                  {cat.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="exp_date"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Expense Date <span className="text-rose-500">*</span>
            </label>
            <input
              id="exp_date"
              type="date"
              value={expenseDate}
              onChange={(e) => setExpenseDate(e.target.value)}
              className={`${INPUT_CLASS} font-mono`}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="exp_amount"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Amount ({currency}) <span className="text-rose-500">*</span>
            </label>
            <input
              id="exp_amount"
              type="number"
              min={0.01}
              step="0.01"
              placeholder="0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className={`${INPUT_CLASS} font-mono`}
            />
          </div>

          <div>
            <label
              htmlFor="exp_vendor"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Vendor / Payee
            </label>
            <input
              id="exp_vendor"
              type="text"
              placeholder="e.g. Medline Surgical Supplies"
              value={vendor}
              onChange={(e) => setVendor(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="exp_description"
            className="block text-xs font-medium text-slate-700 dark:text-slate-300"
          >
            Description <span className="text-rose-500">*</span>
          </label>
          <input
            id="exp_description"
            type="text"
            placeholder="e.g. Sterile gloves, syringes, and IV cannulas restock"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className={INPUT_CLASS}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="exp_method"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Paid Via
            </label>
            <select
              id="exp_method"
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
              className={INPUT_CLASS}
            >
              <option value="cash">Petty Cash</option>
              <option value="bank_transfer">Bank Transfer</option>
              <option value="card">Corporate Card</option>
              <option value="cheque">Cheque</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="exp_reference"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Voucher / Bill Ref#
            </label>
            <input
              id="exp_reference"
              type="text"
              placeholder="Optional bill number"
              value={reference}
              onChange={(e) => setReference(e.target.value)}
              className={`${INPUT_CLASS} font-mono`}
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="exp_attachment"
            className="block text-xs font-medium text-slate-700 dark:text-slate-300"
          >
            Receipt / Supporting Bill Attachment
          </label>
          <div className="mt-1 flex items-center gap-3">
            <label
              htmlFor="exp_attachment"
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-slate-300 bg-slate-50 px-3.5 py-2 text-xs font-medium text-slate-700 transition hover:border-teal-500 hover:text-teal-600 dark:border-[#1E323D] dark:bg-[#0D181F] dark:text-slate-300"
            >
              <Paperclip className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
              {attachment ? 'Change File' : 'Attach Receipt (PDF, PNG, JPG)'}
            </label>
            <input
              id="exp_attachment"
              type="file"
              accept=".pdf,.png,.jpg,.jpeg,.webp"
              onChange={(e) => setAttachment(e.target.files?.[0] ?? null)}
              className="sr-only"
            />
            {attachment && (
              <span className="inline-flex items-center gap-1.5 rounded-md bg-teal-500/15 px-2.5 py-1 font-mono text-xs text-teal-700 dark:text-teal-300">
                <span className="max-w-[180px] truncate">{attachment.name}</span>
                <button
                  type="button"
                  onClick={() => setAttachment(null)}
                  aria-label="Remove attachment"
                  className="text-teal-600 hover:text-rose-500"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            )}
          </div>
        </div>
      </form>
    </Modal>
  );
}