import { useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft,
  Ban,
  CheckCircle2,
  Edit2,
  FileDown,
  Lock,
  Receipt,
} from 'lucide-react';
import {
  cancelInvoice,
  downloadInvoicePdf,
  fetchInvoice,
  formatInvoiceStatusLabel,
  getInvoiceBalance,
  getInvoiceNumber,
  getInvoicePaid,
  getInvoiceTotal,
  INVOICE_STATUS_TONES,
  isInvoiceEditable,
  issueInvoice,
} from '@/api/billing';
import { fetchSettings } from '@/api/settings';
import { NormalizedApiError } from '@/api/client';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { CancelInvoiceModal } from '@/features/billing/components/CancelInvoiceModal';
import { PageHeader } from '@/components/layout/PageHeader';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { LoadingState } from '@/components/ui/LoadingState';
import { ErrorState } from '@/components/ui/ErrorState';
import { useToast } from '@/app/toast/toastStore';

export function InvoiceDetailPage() {
  const { id } = useParams<{ id: string }>();
  const invoiceId = Number(id);
  const location = useLocation();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { hasPermission } = useAuth();

  const isAdmin = location.pathname.startsWith('/admin');
  const isReception = location.pathname.startsWith('/reception');
  const isPortal = location.pathname.startsWith('/portal');
  const baseInvoicesPath = isAdmin
    ? '/admin/billing/invoices'
    : isReception
      ? '/reception/invoices'
      : isPortal
        ? '/portal/invoices'
        : '/finance/invoices';

  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [cancelError, setCancelError] = useState<string | null>(null);
  const [downloadingPdf, setDownloadingPdf] = useState(false);

  const { data: settings } = useQuery({
    queryKey: ['settings'],
    queryFn: fetchSettings,
    enabled: hasPermission('settings.view'),
    staleTime: 5 * 60 * 1000,
    retry: false,
  });

  const { data: invoice, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['invoices', invoiceId],
    queryFn: () => fetchInvoice(invoiceId),
    enabled: Number.isFinite(invoiceId) && invoiceId > 0,
  });

  const issueMutation = useMutation({
    mutationFn: () => issueInvoice(invoiceId),
    onSuccess: (updated) => {
      toast({
        variant: 'success',
        title: 'Invoice issued',
        description: `${getInvoiceNumber(updated)} is now finalized and ready for payment collection.`,
      });
      void queryClient.invalidateQueries({ queryKey: ['invoices'] });
    },
    onError: (err) => {
      toast({
        variant: 'error',
        title: 'Unable to issue invoice',
        description: err instanceof NormalizedApiError ? err.message : 'Issue action failed.',
      });
    },
  });

  const cancelMutation = useMutation({
    mutationFn: (reason: string) => cancelInvoice(invoiceId, reason),
    onSuccess: (updated) => {
      setCancelModalOpen(false);
      setCancelError(null);
      toast({
        variant: 'success',
        title: 'Invoice cancelled',
        description: `${getInvoiceNumber(updated)} has been cancelled.`,
      });
      void queryClient.invalidateQueries({ queryKey: ['invoices'] });
    },
    onError: (err) => {
      setCancelError(
        err instanceof NormalizedApiError ? err.message : 'Unable to cancel invoice.',
      );
    },
  });

  const handleDownloadPdf = async () => {
    if (!invoice) return;
    try {
      setDownloadingPdf(true);
      await downloadInvoicePdf(invoice.id, `${getInvoiceNumber(invoice)}.pdf`);
    } catch {
      toast({
        variant: 'error',
        title: 'PDF download failed',
        description: 'Unable to download invoice PDF.',
      });
    } finally {
      setDownloadingPdf(false);
    }
  };

  if (isLoading) return <LoadingState message="Loading invoice details..." />;
  if (isError || !invoice) {
    return (
      <ErrorState
        title="Unable to load invoice"
        error={error}
        onRetry={() => void refetch()}
      />
    );
  }

  const currency = settings?.currency ?? 'PKR';
  const statusKey = (invoice.status || 'draft').toLowerCase();
  const isDraft = isInvoiceEditable(invoice);
  const canCancel = !isPortal && (statusKey === 'draft' || statusKey === 'issued');
  const patientName =
    invoice.patient?.full_name ?? invoice.patient?.name ?? `Patient #${invoice.patient_id}`;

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
        eyebrow="Patient Statement"
        title={getInvoiceNumber(invoice)}
        subtitle={`Patient: ${patientName}${
          invoice.patient?.patient_number ? ` (${invoice.patient.patient_number})` : ''
        }`}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="secondary"
              isLoading={downloadingPdf}
              onClick={() => void handleDownloadPdf()}
            >
              <FileDown className="h-4 w-4" />
              Download PDF
            </Button>

            {!isPortal && isDraft && (
              <>
                <Link to={`${baseInvoicesPath}/${invoice.id}/edit`}>
                  <Button variant="secondary">
                    <Edit2 className="h-4 w-4" />
                    Edit Draft
                  </Button>
                </Link>
                <Button
                  type="button"
                  isLoading={issueMutation.isPending}
                  onClick={() => issueMutation.mutate()}
                >
                  <CheckCircle2 className="h-4 w-4" />
                  Issue Invoice
                </Button>
              </>
            )}

            {canCancel && (
              <Button
                type="button"
                variant="danger"
                onClick={() => {
                  setCancelError(null);
                  setCancelModalOpen(true);
                }}
              >
                <Ban className="h-4 w-4" />
                Cancel Invoice
              </Button>
            )}
          </div>
        }
      />

      {/* Status & Locked Indicator Banner */}
      <div className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center dark:border-[#1E323D] dark:bg-[#111E26]">
        <div className="flex flex-wrap items-center gap-3">
          <Badge tone={INVOICE_STATUS_TONES[statusKey] ?? 'neutral'}>
            {formatInvoiceStatusLabel(statusKey)}
          </Badge>
          {!isDraft && (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
              <Lock className="h-3.5 w-3.5 text-slate-400" />
              Locked against line-item edits
            </span>
          )}
        </div>

        <div className="flex flex-wrap gap-6 font-mono text-xs text-slate-600 dark:text-slate-300">
          <div>
            <span className="text-slate-400">Created: </span>
            {(invoice.invoice_date ?? invoice.created_at ?? '').slice(0, 10) || '—'}
          </div>
          {invoice.due_date && (
            <div>
              <span className="text-slate-400">Due: </span>
              {invoice.due_date.slice(0, 10)}
            </div>
          )}
        </div>
      </div>

      {/* Itemized Charges Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-[#1E323D] dark:bg-[#111E26]">
        <div className="border-b border-slate-200 px-5 py-3.5 dark:border-[#1E323D]">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Itemized Charges</h2>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm dark:divide-[#1E323D]">
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:bg-[#0D181F] dark:text-slate-400">
              <tr>
                <th className="px-5 py-3">Description</th>
                <th className="px-5 py-3 text-right">Qty</th>
                <th className="px-5 py-3 text-right">Unit Price</th>
                <th className="px-5 py-3 text-right">Tax</th>
                <th className="px-5 py-3 text-right">Line Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-[#1E323D]">
              {(invoice.items ?? []).map((item, idx) => {
                const qty = Number(item.quantity ?? 1);
                const price = Number(item.unit_price ?? 0);
                const computedLine =
                  item.line_total ?? item.total ?? qty * price * (1 + Number(item.tax_rate ?? 0) / 100);
                return (
                  <tr key={item.id ?? idx}>
                    <td className="px-5 py-3 font-medium text-slate-900 dark:text-white">
                      {item.description}
                    </td>
                    <td className="px-5 py-3 text-right font-mono text-xs">{qty}</td>
                    <td className="px-5 py-3 text-right font-mono text-xs">
                      {currency} {price.toLocaleString()}
                    </td>
                    <td className="px-5 py-3 text-right font-mono text-xs text-slate-500">
                      {item.tax_rate ? `${item.tax_rate}%` : '—'}
                    </td>
                    <td className="px-5 py-3 text-right font-mono text-xs font-semibold text-slate-900 dark:text-white">
                      {currency} {Number(computedLine).toLocaleString()}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Totals Footer */}
        <div className="border-t border-slate-200 bg-slate-50/70 px-5 py-4 dark:border-[#1E323D] dark:bg-[#0D181F]">
          <div className="ml-auto max-w-xs space-y-1.5 text-xs">
            <div className="flex justify-between text-slate-600 dark:text-slate-400">
              <span>Subtotal</span>
              <span className="font-mono font-semibold">
                {currency} {Number(invoice.subtotal ?? 0).toLocaleString()}
              </span>
            </div>
            {Number(invoice.discount_amount ?? 0) > 0 && (
              <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                <span>Discount</span>
                <span className="font-mono">
                  - {currency} {Number(invoice.discount_amount).toLocaleString()}
                </span>
              </div>
            )}
            <div className="flex justify-between text-slate-600 dark:text-slate-400">
              <span>Tax</span>
              <span className="font-mono">
                {currency} {Number(invoice.tax_amount ?? 0).toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between border-t border-slate-200 pt-2 text-sm font-bold text-slate-900 dark:border-[#1E323D] dark:text-white">
              <span>Total</span>
              <span className="font-mono">
                {currency} {getInvoiceTotal(invoice).toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between text-slate-600 dark:text-slate-400">
              <span>Paid</span>
              <span className="font-mono text-emerald-600 dark:text-emerald-400">
                {currency} {getInvoicePaid(invoice).toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between font-bold text-teal-600 dark:text-teal-400">
              <span>Balance Due</span>
              <span className="font-mono">
                {statusKey === 'cancelled'
                  ? `${currency} 0`
                  : `${currency} ${getInvoiceBalance(invoice).toLocaleString()}`}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Recorded Payments Section */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-[#1E323D] dark:bg-[#111E26]">
        <div className="flex items-center gap-2 border-b border-slate-200 px-5 py-3.5 dark:border-[#1E323D]">
          <Receipt className="h-4 w-4 text-teal-600 dark:text-teal-400" />
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
            Payments &amp; Receipts ({invoice.payments?.length ?? 0})
          </h2>
        </div>

        {!invoice.payments || invoice.payments.length === 0 ? (
          <p className="px-5 py-6 text-xs text-slate-500 dark:text-slate-400">
            No payments recorded against this invoice yet.
          </p>
        ) : (
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm dark:divide-[#1E323D]">
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:bg-[#0D181F] dark:text-slate-400">
              <tr>
                <th className="px-5 py-3">Receipt #</th>
                <th className="px-5 py-3">Method</th>
                <th className="px-5 py-3">Date</th>
                <th className="px-5 py-3 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-[#1E323D]">
              {invoice.payments.map((pay) => (
                <tr key={pay.id}>
                  <td className="px-5 py-3 font-mono text-xs font-semibold text-teal-600 dark:text-teal-400">
                    {pay.payment_number ?? `PAY-${pay.id}`}
                  </td>
                  <td className="px-5 py-3 text-xs capitalize">
                    {pay.payment_method ?? pay.method ?? 'Cash'}
                  </td>
                  <td className="px-5 py-3 font-mono text-xs text-slate-500">
                    {(pay.paid_at ?? pay.created_at ?? '').slice(0, 10) || '—'}
                  </td>
                  <td className="px-5 py-3 text-right font-mono text-xs font-bold text-emerald-600 dark:text-emerald-400">
                    {currency} {Number(pay.amount ?? 0).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <CancelInvoiceModal
        invoice={cancelModalOpen ? invoice : null}
        isSubmitting={cancelMutation.isPending}
        errorMessage={cancelError}
        onClose={() => {
          setCancelModalOpen(false);
          setCancelError(null);
        }}
        onConfirm={(reason) => cancelMutation.mutate(reason)}
      />
    </div>
  );
}