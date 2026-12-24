import { useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { CheckCircle2, XCircle } from 'lucide-react';
import { verifyOnlinePaymentReturn } from '@/api/billing';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/Button';
import { LoadingState } from '@/components/ui/LoadingState';

export function OnlinePaymentReturnPage() {
  const [searchParams] = useSearchParams();
  const queryClient = useQueryClient();
  const reference = searchParams.get('reference') ?? '';
  const invoiceId = searchParams.get('invoice_id') ?? '';
  const gateway = searchParams.get('gateway') ?? 'sandbox';
  const statusParam = searchParams.get('status') ?? 'succeeded';

  const { data, isLoading } = useQuery({
    queryKey: ['online-payment-return', { reference, invoiceId, gateway, statusParam }],
    queryFn: () =>
      verifyOnlinePaymentReturn({
        reference,
        invoice_id: invoiceId,
        gateway,
        status: statusParam,
      }),
  });

  useEffect(() => {
    if (data) {
      void queryClient.invalidateQueries({ queryKey: ['invoices'] });
      void queryClient.invalidateQueries({ queryKey: ['portal'] });
    }
  }, [data, queryClient]);

  if (isLoading) {
    return <LoadingState message="Confirming your online payment status..." />;
  }

  const finalStatus = (data?.status ?? statusParam).toLowerCase();
  const isSuccess =
    finalStatus === 'succeeded' || finalStatus === 'paid' || finalStatus === 'success';
  const resolvedInvoiceId = data?.invoice_id ?? (invoiceId ? Number(invoiceId) : undefined);

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <PageHeader
        eyebrow="Patient Portal · Payment Gateway Return"
        title={isSuccess ? 'Online Payment Confirmed' : 'Online Payment Not Completed'}
        subtitle="Your gateway transaction status has been synchronized with your hospital billing statement."
      />

      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-[#1E323D] dark:bg-[#111E26]">
        <div className="flex items-start gap-3">
          {isSuccess ? (
            <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-500" />
          ) : (
            <XCircle className="mt-0.5 h-6 w-6 shrink-0 text-rose-500" />
          )}
          <div className="space-y-1 text-sm">
            <p className="font-semibold text-slate-900 dark:text-white">
              {isSuccess
                ? 'Thank you! Your payment has been applied to your invoice.'
                : 'The payment session was cancelled or declined by the gateway.'}
            </p>
            {reference && (
              <p className="font-mono text-xs text-slate-500 dark:text-slate-400">
                Transaction Reference: {reference}
              </p>
            )}
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          {resolvedInvoiceId && (
            <Link to={`/portal/invoices/${resolvedInvoiceId}`}>
              <Button>View Invoice &amp; Receipt</Button>
            </Link>
          )}
          <Link to="/portal/invoices">
            <Button variant="secondary">Back to My Invoices</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}