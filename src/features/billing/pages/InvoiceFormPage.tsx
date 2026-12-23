import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useFieldArray, useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AlertCircle, ArrowLeft, Lock, Plus, Save, Trash2 } from 'lucide-react';
import {
  createInvoice,
  fetchInvoice,
  fetchPriceList,
  getInvoiceNumber,
  getPriceItemAmount,
  getPriceItemCode,
  isInvoiceEditable,
  isPriceItemActive,
  updateInvoice,
} from '@/api/billing';
import { fetchPatients, getPatientDisplayName } from '@/api/patients';
import { fetchSettings } from '@/api/settings';
import { NormalizedApiError } from '@/api/client';
import { useAuth } from '@/features/auth/hooks/useAuth';
import {
  invoiceFormSchema,
  type InvoiceFormValues,
} from '@/features/billing/schemas/invoiceSchema';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/Button';
import { LoadingState } from '@/components/ui/LoadingState';
import { ErrorState } from '@/components/ui/ErrorState';
import { useToast } from '@/app/toast/toastStore';
import { applyServerFieldErrors } from '@/utils/formErrors';

const INPUT_CLASS =
  'mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-500 focus:outline-none dark:border-[#1E323D] dark:bg-[#13222B] dark:text-slate-100';

export function InvoiceFormPage() {
  const { id } = useParams<{ id?: string }>();
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { hasPermission } = useAuth();

  const isEditMode = Boolean(id);
  const invoiceId = id ? Number(id) : undefined;
  const preselectedPatientId = searchParams.get('patient_id') ?? '';

  const isAdmin = location.pathname.startsWith('/admin');
  const isReception = location.pathname.startsWith('/reception');
  const baseInvoicesPath = isAdmin
    ? '/admin/billing/invoices'
    : isReception
      ? '/reception/invoices'
      : '/finance/invoices';

  const [bannerMessage, setBannerMessage] = useState<string | null>(null);

  const { data: settings } = useQuery({
    queryKey: ['settings'],
    queryFn: fetchSettings,
    enabled: hasPermission('settings.view'),
    staleTime: 5 * 60 * 1000,
    retry: false,
  });

  const defaultTaxRate = Number(settings?.tax_rate ?? 0);
  const currency = settings?.currency ?? 'PKR';

  const invoiceQuery = useQuery({
    queryKey: ['invoices', invoiceId],
    queryFn: () => fetchInvoice(invoiceId!),
    enabled: isEditMode && Number.isFinite(invoiceId) && (invoiceId ?? 0) > 0,
  });

  const patientsQuery = useQuery({
    queryKey: ['patients', 'selector'],
    queryFn: () => fetchPatients({ per_page: 100 }),
  });

  const priceListQuery = useQuery({
    queryKey: ['price-list', 'selector'],
    queryFn: () => fetchPriceList({ per_page: 100 }),
  });

  const activeCatalog = (priceListQuery.data?.items ?? []).filter(isPriceItemActive);

  const {
    register,
    control,
    handleSubmit,
    reset,
    setValue,
    setError,
    formState: { errors },
  } = useForm<InvoiceFormValues>({
    resolver: zodResolver(invoiceFormSchema),
    mode: 'onBlur',
    defaultValues: {
      patient_id: preselectedPatientId,
      due_date: '',
      discount_amount: 0,
      notes: '',
      items: [{ price_item_id: '', description: '', quantity: 1, unit_price: 0, tax_rate: 0 }],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'items',
  });

  useEffect(() => {
    if (invoiceQuery.data) {
      const inv = invoiceQuery.data;
      reset({
        patient_id: String(inv.patient_id),
        due_date: inv.due_date ? inv.due_date.slice(0, 10) : '',
        discount_amount: Number(inv.discount_amount ?? 0),
        notes: inv.notes ?? '',
        items:
          inv.items && inv.items.length > 0
            ? inv.items.map((item) => ({
                price_item_id: item.price_item_id ? String(item.price_item_id) : '',
                description: item.description,
                quantity: Number(item.quantity ?? 1),
                unit_price: Number(item.unit_price ?? 0),
                tax_rate: Number(item.tax_rate ?? 0),
              }))
            : [{ price_item_id: '', description: '', quantity: 1, unit_price: 0, tax_rate: 0 }],
      });
    }
  }, [invoiceQuery.data, reset]);

 const watchedItems =
    useWatch({
      control,
      name: 'items',
    }) ?? [];
  const watchedDiscountRaw = useWatch({
    control,
    name: 'discount_amount',
  });
  const watchedDiscount = Number(watchedDiscountRaw ?? 0);

  // Live Totals Calculation
  const subtotal = watchedItems.reduce((sum, item) => {
    const qty = Number.isFinite(item.quantity) ? item.quantity : 0;
    const price = Number.isFinite(item.unit_price) ? item.unit_price : 0;
    return sum + qty * price;
  }, 0);

  const totalTax = watchedItems.reduce((sum, item) => {
    const qty = Number.isFinite(item.quantity) ? item.quantity : 0;
    const price = Number.isFinite(item.unit_price) ? item.unit_price : 0;
    const rate = Number.isFinite(item.tax_rate) ? item.tax_rate : 0;
    return sum + qty * price * (rate / 100);
  }, 0);

  const safeDiscount = Number.isFinite(watchedDiscount) ? Math.max(0, watchedDiscount) : 0;
  const grandTotal = Math.max(0, subtotal - safeDiscount + totalTax);

  const saveMutation = useMutation({
    mutationFn: (values: InvoiceFormValues) => {
      const payload = {
        patient_id: Number(values.patient_id),
        due_date: values.due_date || null,
        discount_amount: Number(values.discount_amount || 0),
        tax_amount: Number(totalTax.toFixed(2)),
        notes: values.notes || null,
        items: values.items.map((item) => ({
          price_item_id: item.price_item_id ? Number(item.price_item_id) : null,
          description: item.description,
          quantity: item.quantity,
          unit_price: item.unit_price,
          tax_rate: item.tax_rate,
        })),
      };
      return isEditMode && invoiceId
        ? updateInvoice(invoiceId, payload)
        : createInvoice(payload);
    },
    onSuccess: (saved) => {
      toast({
        variant: 'success',
        title: isEditMode ? 'Draft invoice updated' : 'Draft invoice created',
        description: `${getInvoiceNumber(saved)} saved successfully.`,
      });
      void queryClient.invalidateQueries({ queryKey: ['invoices'] });
      navigate(`${baseInvoicesPath}/${saved.id}`);
    },
    onError: (err) => {
      applyServerFieldErrors(err, setError);
      if (err instanceof NormalizedApiError && err.status !== 422) {
        setBannerMessage(err.message);
      }
    },
  });

  if (isEditMode && invoiceQuery.isLoading) {
    return <LoadingState message="Loading invoice draft..." />;
  }

  if (isEditMode && (invoiceQuery.isError || !invoiceQuery.data)) {
    return (
      <ErrorState
        title="Unable to load invoice"
        error={invoiceQuery.error}
        onRetry={() => void invoiceQuery.refetch()}
      />
    );
  }

  // Locked Invoice Guard: Only 'draft' invoices can be edited
  if (isEditMode && invoiceQuery.data && !isInvoiceEditable(invoiceQuery.data)) {
    const lockedInv = invoiceQuery.data;
    return (
      <div className="space-y-4">
        <PageHeader
          eyebrow="Locked Financial Record"
          title={`${getInvoiceNumber(lockedInv)} is Read-Only`}
          subtitle={`This invoice has status "${lockedInv.status}" and can no longer be edited.`}
        />
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-6 text-sm text-amber-800 dark:text-amber-200">
          <div className="flex items-center gap-2 font-semibold">
            <Lock className="h-4 w-4 text-amber-500" />
            Issued, paid, and cancelled invoices are locked against line-item modifications.
          </div>
          <div className="mt-4">
            <Link to={`${baseInvoicesPath}/${lockedInv.id}`}>
              <Button>Return to Invoice Detail</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          to={baseInvoicesPath}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 transition hover:text-teal-600 dark:text-slate-400 dark:hover:text-teal-400"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Invoices
        </Link>
      </div>

      <PageHeader
        eyebrow="Billing & Invoicing"
        title={
          isEditMode && invoiceQuery.data
            ? `Edit Draft ${getInvoiceNumber(invoiceQuery.data)}`
            : 'Create Patient Invoice'
        }
        subtitle="Add catalog services or custom charge rows, apply discounts and tax, and save as an editable draft."
      />

      <form
        onSubmit={handleSubmit((vals) => {
          setBannerMessage(null);
          saveMutation.mutate(vals);
        })}
        className="space-y-6"
        noValidate
      >
        {bannerMessage && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-lg border border-rose-500/30 bg-rose-500/10 p-3.5 text-sm text-rose-700 dark:text-rose-300"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
            <span>{bannerMessage}</span>
          </div>
        )}

        {/* Patient & Due Date Header */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-[#1E323D] dark:bg-[#111E26]">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label
                htmlFor="invoice_patient_id"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Patient <span className="text-rose-500">*</span>
              </label>
              <select id="invoice_patient_id" {...register('patient_id')} className={INPUT_CLASS}>
                <option value="">Select patient...</option>
                {(patientsQuery.data?.items ?? []).map((p) => (
                  <option key={p.id} value={p.id}>
                    {getPatientDisplayName(p)} ({p.patient_number})
                  </option>
                ))}
              </select>
              {errors.patient_id && (
                <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                  {errors.patient_id.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="invoice_due_date"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Due Date
              </label>
              <input
                id="invoice_due_date"
                type="date"
                {...register('due_date')}
                className={`${INPUT_CLASS} font-mono`}
              />
            </div>
          </div>
        </div>

        {/* Itemized Charge Rows */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-[#1E323D] dark:bg-[#111E26]">
          <div className="flex items-center justify-between border-b border-slate-200 pb-4 dark:border-[#1E323D]">
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                Invoice Line Items
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Select a service from the hospital price list or enter custom charges.
              </p>
            </div>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() =>
                append({
                  price_item_id: '',
                  description: '',
                  quantity: 1,
                  unit_price: 0,
                  tax_rate: 0,
                })
              }
            >
              <Plus className="h-3.5 w-3.5" />
              Add Row
            </Button>
          </div>

          {errors.items?.root && (
            <p className="mt-3 text-xs text-rose-600 dark:text-rose-400">
              {errors.items.root.message}
            </p>
          )}

          <div className="mt-4 space-y-4">
            {fields.map((field, index) => {
              const rowQty = Number(watchedItems[index]?.quantity ?? 0);
              const rowPrice = Number(watchedItems[index]?.unit_price ?? 0);
              const rowTax = Number(watchedItems[index]?.tax_rate ?? 0);
              const rowSubtotal = rowQty * rowPrice;
              const rowTotal = rowSubtotal + rowSubtotal * (rowTax / 100);

              return (
                <div
                  key={field.id}
                  className="grid grid-cols-1 gap-3 rounded-lg border border-slate-200/90 bg-slate-50/60 p-3.5 md:grid-cols-12 dark:border-[#1E323D] dark:bg-[#0D181F]"
                >
                  {/* Catalog Quick Picker */}
                  {activeCatalog.length > 0 && (
                    <div className="md:col-span-3">
                      <label className="block text-[11px] font-medium text-slate-500 dark:text-slate-400">
                        Catalog Service
                      </label>
                      <select
                        aria-label={`Catalog service row ${index + 1}`}
                        {...register(`items.${index}.price_item_id`, {
                          onChange: (e) => {
                            const chosen = activeCatalog.find(
                              (c) => String(c.id) === e.target.value,
                            );
                            if (chosen) {
                              setValue(`items.${index}.description`, chosen.name, {
                                shouldValidate: true,
                              });
                              setValue(`items.${index}.unit_price`, getPriceItemAmount(chosen), {
                                shouldValidate: true,
                              });
                              setValue(
                                `items.${index}.tax_rate`,
                                chosen.tax_applicable ? defaultTaxRate : 0,
                              );
                            }
                          },
                        })}
                        className={INPUT_CLASS}
                      >
                        <option value="">Custom item...</option>
                        {activeCatalog.map((item) => (
                          <option key={item.id} value={item.id}>
                            {getPriceItemCode(item)} — {item.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {/* Description */}
                  <div className={activeCatalog.length > 0 ? 'md:col-span-3' : 'md:col-span-5'}>
                    <label className="block text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      Description <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      placeholder="Service or item description"
                      aria-label={`Description row ${index + 1}`}
                      {...register(`items.${index}.description`)}
                      className={INPUT_CLASS}
                    />
                    {errors.items?.[index]?.description && (
                      <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                        {errors.items[index]?.description?.message}
                      </p>
                    )}
                  </div>

                  {/* Qty */}
                  <div className="md:col-span-1">
                    <label className="block text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      Qty
                    </label>
                    <input
                      type="number"
                      min={1}
                      aria-label={`Quantity row ${index + 1}`}
                      {...register(`items.${index}.quantity`, { valueAsNumber: true })}
                      className={`${INPUT_CLASS} font-mono`}
                    />
                  </div>

                  {/* Unit Price */}
                  <div className="md:col-span-2">
                    <label className="block text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      Unit Price
                    </label>
                    <input
                      type="number"
                      min={0}
                      step="0.01"
                      aria-label={`Unit price row ${index + 1}`}
                      {...register(`items.${index}.unit_price`, { valueAsNumber: true })}
                      className={`${INPUT_CLASS} font-mono`}
                    />
                  </div>

                  {/* Tax % */}
                  <div className="md:col-span-1">
                    <label className="block text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      Tax %
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      step="0.1"
                      aria-label={`Tax percent row ${index + 1}`}
                      {...register(`items.${index}.tax_rate`, { valueAsNumber: true })}
                      className={`${INPUT_CLASS} font-mono`}
                    />
                  </div>

                  {/* Line Total & Remove */}
                  <div className="flex items-end justify-between gap-2 md:col-span-2">
                    <div className="pb-2">
                      <p className="text-[10px] uppercase text-slate-400">Line Total</p>
                      <p className="font-mono text-xs font-bold text-slate-900 dark:text-white">
                        {currency} {rowTotal.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                      </p>
                    </div>
                    {fields.length > 1 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => remove(index)}
                        aria-label={`Remove row ${index + 1}`}
                      >
                        <Trash2 className="h-4 w-4 text-rose-500" />
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Notes + Live Totals Summary */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-7 dark:border-[#1E323D] dark:bg-[#111E26]">
            <label
              htmlFor="invoice_notes"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Billing Notes / Remarks
            </label>
            <textarea
              id="invoice_notes"
              rows={4}
              placeholder="Optional notes visible on the patient invoice"
              {...register('notes')}
              className={INPUT_CLASS}
            />
          </div>

          <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-5 dark:border-[#1E323D] dark:bg-[#111E26]">
            <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
              <span>Subtotal</span>
              <span className="font-mono font-semibold text-slate-900 dark:text-white">
                {currency} {subtotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </span>
            </div>

            <div className="flex items-center justify-between gap-4 text-xs text-slate-600 dark:text-slate-400">
              <label htmlFor="invoice_discount">Discount ({currency})</label>
              <input
                id="invoice_discount"
                type="number"
                min={0}
                step="0.01"
                {...register('discount_amount', { valueAsNumber: true })}
                className="w-32 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-right font-mono text-xs text-slate-900 focus:border-teal-500 focus:outline-none dark:border-[#1E323D] dark:bg-[#13222B] dark:text-slate-100"
              />
            </div>

            <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
              <span>Tax Total</span>
              <span className="font-mono font-semibold text-slate-900 dark:text-white">
                {currency} {totalTax.toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </span>
            </div>

            <div className="flex items-center justify-between border-t border-slate-200 pt-3 text-sm font-bold text-slate-900 dark:border-[#1E323D] dark:text-white">
              <span>Grand Total</span>
              <span className="font-mono text-base text-teal-600 dark:text-teal-400">
                {currency} {grandTotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </span>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-end gap-3">
          <Link to={baseInvoicesPath}>
            <Button type="button" variant="secondary">
              Cancel
            </Button>
          </Link>
          <Button type="submit" isLoading={saveMutation.isPending}>
            <Save className="h-4 w-4" />
            {isEditMode ? 'Update Draft Invoice' : 'Save Draft Invoice'}
          </Button>
        </div>
      </form>
    </div>
  );
}