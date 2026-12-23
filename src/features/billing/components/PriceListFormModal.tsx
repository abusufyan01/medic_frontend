import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, Save } from 'lucide-react';
import {
  getPriceItemAmount,
  getPriceItemCode,
  isPriceItemActive,
  type PriceListItem,
} from '@/api/billing';
import {
  PRICE_CATEGORIES,
  priceListSchema,
  type PriceListFormValues,
} from '@/features/billing/schemas/priceListSchema';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { applyServerFieldErrors } from '@/utils/formErrors';

interface PriceListFormModalProps {
  isOpen: boolean;
  editingItem: PriceListItem | null;
  currency: string;
  isSubmitting: boolean;
  serverError: unknown;
  bannerMessage?: string | null;
  onClose: () => void;
  onSubmitValues: (values: PriceListFormValues) => void | Promise<void>;
}

const INPUT_CLASS =
  'mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20 dark:border-[#1E323D] dark:bg-[#13222B] dark:text-slate-100 dark:placeholder:text-slate-500';

export function PriceListFormModal({
  isOpen,
  editingItem,
  currency,
  isSubmitting,
  serverError,
  bannerMessage,
  onClose,
  onSubmitValues,
}: PriceListFormModalProps) {
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<PriceListFormValues>({
    resolver: zodResolver(priceListSchema),
    mode: 'onBlur',
    defaultValues: {
      code: '',
      name: '',
      category: 'consultation',
      unit_price: 0,
      tax_applicable: false,
      description: '',
      is_active: true,
    },
  });

  useEffect(() => {
    if (!isOpen) return;
    if (editingItem) {
      reset({
        code: editingItem.code ?? editingItem.item_code ?? getPriceItemCode(editingItem),
        name: editingItem.name,
        category: editingItem.category || 'other',
        unit_price: getPriceItemAmount(editingItem),
        tax_applicable: Boolean(editingItem.tax_applicable),
        description: editingItem.description ?? '',
        is_active: isPriceItemActive(editingItem),
      });
    } else {
      reset({
        code: '',
        name: '',
        category: 'consultation',
        unit_price: 0,
        tax_applicable: false,
        description: '',
        is_active: true,
      });
    }
  }, [isOpen, editingItem, reset]);

  useEffect(() => {
    if (serverError) {
      applyServerFieldErrors(serverError, setError);
    }
  }, [serverError, setError]);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editingItem ? 'Edit Price List Item' : 'Add Price List Item'}
      description={
        editingItem
          ? 'Update the service tariff, category, or active billing availability.'
          : 'Define a new billable hospital service, test, procedure, or room tariff.'
      }
      footer={
        <>
          <Button type="button" variant="secondary" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" form="price-list-form" isLoading={isSubmitting}>
            <Save className="h-4 w-4" />
            {editingItem ? 'Save Changes' : 'Create Item'}
          </Button>
        </>
      }
    >
      <form
        id="price-list-form"
        onSubmit={handleSubmit(onSubmitValues)}
        className="space-y-4"
        noValidate
      >
        {bannerMessage && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-700 dark:text-rose-300"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
            <span>{bannerMessage}</span>
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="price_code"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Service Code
            </label>
            <input
              id="price_code"
              type="text"
              placeholder="e.g. LAB-CBC"
              {...register('code')}
              className={`${INPUT_CLASS} font-mono uppercase`}
            />
            {errors.code && (
              <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{errors.code.message}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="price_category"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Category <span className="text-rose-500">*</span>
            </label>
            <select id="price_category" {...register('category')} className={INPUT_CLASS}>
              {PRICE_CATEGORIES.map((cat) => (
                <option key={cat.value} value={cat.value}>
                  {cat.label}
                </option>
              ))}
            </select>
            {errors.category && (
              <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                {errors.category.message}
              </p>
            )}
          </div>
        </div>

        <div>
          <label
            htmlFor="price_name"
            className="block text-xs font-medium text-slate-700 dark:text-slate-300"
          >
            Service / Charge Name <span className="text-rose-500">*</span>
          </label>
          <input
            id="price_name"
            type="text"
            placeholder="e.g. Complete Blood Count (CBC)"
            {...register('name')}
            className={INPUT_CLASS}
          />
          {errors.name && (
            <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{errors.name.message}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="price_amount"
            className="block text-xs font-medium text-slate-700 dark:text-slate-300"
          >
            Unit Price ({currency}) <span className="text-rose-500">*</span>
          </label>
          <input
            id="price_amount"
            type="number"
            min={0}
            step="0.01"
            {...register('unit_price', { valueAsNumber: true })}
            className={`${INPUT_CLASS} font-mono`}
          />
          {errors.unit_price && (
            <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
              {errors.unit_price.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="price_desc"
            className="block text-xs font-medium text-slate-700 dark:text-slate-300"
          >
            Billing Notes / Description
          </label>
          <textarea
            id="price_desc"
            rows={2}
            placeholder="Optional description shown on itemized bills"
            {...register('description')}
            className={INPUT_CLASS}
          />
          {errors.description && (
            <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
              {errors.description.message}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-6 pt-1">
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
            <input
              type="checkbox"
              {...register('is_active')}
              className="h-4 w-4 rounded border-slate-300 text-teal-600 focus:ring-teal-500"
            />
            Active (Available for Invoicing)
          </label>

          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
            <input
              type="checkbox"
              {...register('tax_applicable')}
              className="h-4 w-4 rounded border-slate-300 text-teal-600 focus:ring-teal-500"
            />
            Subject to Hospital Tax
          </label>
        </div>
      </form>
    </Modal>
  );
}