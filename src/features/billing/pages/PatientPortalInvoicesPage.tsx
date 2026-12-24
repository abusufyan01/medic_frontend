import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useMutation, useQuery } from '@tanstack/react-query';
import { CreditCard, Eye, FileDown } from 'lucide-react';
import {
  downloadInvoicePdf,
  fetchInvoices,
  formatInvoiceStatusLabel,
  getInvoiceBalance,
  getInvoiceNumber,
  getInvoiceTotal,
  initiateOnlinePayment,
  INVOICE_STATUS_TONES,
  type InvoiceRecord,
} from '@/api/billing';
import { NormalizedApiError } from '@/api/client';
import { PageHeader } from '@/components/layout/PageHeader';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { LoadingState } from '@/components/ui/LoadingState';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { useToast } from '@/app/toast/toastStore';

export function PatientPortalInvoicesPage() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [payingInvoiceId, setPayingInvoiceId] = useState<number | null>(null);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['portal', 'invoices'],
    queryFn: () => fetchInvoices({ page: 1, per_page: 50 }),
  });

  const payOnlineMutation = useMutation({
    mutationFn: (inv: InvoiceRecord) => {
      setPayingInvoiceId(inv.id);
      const returnUrl = `${window.location.origin}/portal/payments/return?invoice_id=${inv.id}`;
      return initiateOnlinePayment(inv.id, returnUrl);
    },
    onSuccess: (res, inv) => {
      const externalUrl = res.checkout_url ?? res.redirect_url;
      if (externalUrl && /^https?:\/\//i.test(externalUrl)) {
        window.location.assign(externalUrl);
        return;
      }
      const ref = encodeURIComponent(
        res.reference ?? res.transaction_reference ?? `ONL-${inv.id}`,
      );
      const gw = encodeURIComponent(res.gateway ?? 'sandbox');
      navigate(
        `/portal/payments/return?invoice_id=${inv.id}&reference=${ref}&gateway=${gw}&status=succeeded`,
      );
    },
    onError: (err) => {
      toast({
        variant: 'error',
        title: 'Online payment failed',
        description:
          err instanceof NormalizedApiError ? err.message : 'Unable to start online checkout.',
      });
    },
    onSettled: () => setPayingInvoiceId(null),
  });

  return (
    <div>
      <PageHeader
        eyebrow="Patient Portal · Billing"
        title="My Invoices & Online Payments"
        subtitle="Review your hospital bills, download PDF receipts, and pay open balances securely online."
      />

      {isLoading ? (
        <LoadingState message="Loading your invoices..." />
      ) : isError ? (
        <ErrorState title="Unable to load your invoices" error={error} onRetry={() => void refetch()} />
      ) : !data || data.items.length === 0 ? (
        <EmptyState
          title="No invoices on file"
          description="Your consultation, lab, and hospital invoices will appear here once issued."
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-[#1E323D] dark:bg-[#111E26]">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm dark:divide-[#1E323D]">
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:bg-[#0D181F] dark:text-slate-400">
              <tr>
                <th className="px-5 py-3.5">Invoice #</th>
                <th className="px-5 py-3.5">Date</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Total</th>
                <th className="px-5 py-3.5 text-right">Balance Due</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-[#1E323D]">
              {data.items.map((inv) => {
                const statusKey = (inv.status || 'draft').toLowerCase();
                const balance = getInvoiceBalance(inv);
                const canPayOnline =
                  (statusKey === 'issued' || statusKey === 'partially_paid') && balance > 0;

                return (
                  <tr key={inv.id}>
                    <td className="px-5 py-3.5 font-mono text-xs font-bold text-teal-600 dark:text-teal-400">
                      <Link to={`/portal/invoices/${inv.id}`} className="hover:underline">
                        {getInvoiceNumber(inv)}
                      </Link>
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs text-slate-600 dark:text-slate-300">
                      {(inv.invoice_date ?? inv.created_at ?? '').slice(0, 10) || '—'}
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge tone={INVOICE_STATUS_TONES[statusKey] ?? 'neutral'}>
                        {formatInvoiceStatusLabel(statusKey)}
                      </Badge>
                    </td>
                    <td className="px-5 py-3.5 text-right font-mono text-xs font-bold">
                      PKR {getInvoiceTotal(inv).toLocaleString()}
                    </td>
                    <td className="px-5 py-3.5 text-right font-mono text-xs font-semibold">
                      PKR {balance.toLocaleString()}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center justify-end gap-2">
                        <Link
                          to={`/portal/invoices/${inv.id}`}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-[#1E323D] dark:bg-[#13222B] dark:text-slate-200"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          View
                        </Link>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() =>
                            void downloadInvoicePdf(inv.id, `${getInvoiceNumber(inv)}.pdf`)
                          }
                        >
                          <FileDown className="h-3.5 w-3.5" />
                        </Button>
                        {canPayOnline && (
                          <Button
                            type="button"
                            size="sm"
                            isLoading={payingInvoiceId === inv.id}
                            onClick={() => payOnlineMutation.mutate(inv)}
                          >
                            <CreditCard className="h-3.5 w-3.5" />
                            Pay Online
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}