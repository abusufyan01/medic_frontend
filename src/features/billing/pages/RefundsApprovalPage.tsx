import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CheckCircle2, XCircle } from 'lucide-react';
import { approveRefund, fetchRefunds, rejectRefund, type RefundRecord } from '@/api/billing';
import { fetchSettings } from '@/api/settings';
import { NormalizedApiError } from '@/api/client';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { PageHeader } from '@/components/layout/PageHeader';
import { BillingSubNav } from '@/features/billing/components/BillingSubNav';
import { Button } from '@/components/ui/Button';
import { Badge, type BadgeTone } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { LoadingState } from '@/components/ui/LoadingState';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { Pagination } from '@/components/ui/Pagination';
import { useToast } from '@/app/toast/toastStore';

const REFUND_TONES: Record<string, BadgeTone> = {
  pending: 'amber',
  approved: 'emerald',
  rejected: 'rose',
};

export function RefundsApprovalPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { hasPermission, hasRole } = useAuth();

  const page = Number(searchParams.get('page') ?? '1');
  const statusFilter = searchParams.get('status') ?? '';
  const canApprove = hasRole('admin') || hasPermission('refunds.approve');

  const [rejectTarget, setRejectTarget] = useState<RefundRecord | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  const { data: settings } = useQuery({
    queryKey: ['settings'],
    queryFn: fetchSettings,
    enabled: hasPermission('settings.view'),
    staleTime: 5 * 60 * 1000,
    retry: false,
  });

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['refunds', { page, status: statusFilter }],
    queryFn: () => fetchRefunds({ page, per_page: 15, status: statusFilter }),
  });

  const approveMutation = useMutation({
    mutationFn: (paymentId: number) => approveRefund(paymentId),
    onSuccess: () => {
      toast({
        variant: 'success',
        title: 'Refund approved',
        description: 'Refund has been authorized and ledger balances updated.',
      });
      void queryClient.invalidateQueries({ queryKey: ['refunds'] });
      void queryClient.invalidateQueries({ queryKey: ['invoices'] });
    },
    onError: (err) => {
      toast({
        variant: 'error',
        title: 'Approval failed',
        description: err instanceof NormalizedApiError ? err.message : 'Unable to approve refund.',
      });
    },
  });

  const rejectMutation = useMutation({
    mutationFn: ({ paymentId, reason }: { paymentId: number; reason: string }) =>
      rejectRefund(paymentId, reason),
    onSuccess: () => {
      setRejectTarget(null);
      setRejectReason('');
      toast({
        variant: 'success',
        title: 'Refund rejected',
        description: 'Refund request has been declined.',
      });
      void queryClient.invalidateQueries({ queryKey: ['refunds'] });
    },
    onError: (err) => {
      toast({
        variant: 'error',
        title: 'Rejection failed',
        description: err instanceof NormalizedApiError ? err.message : 'Unable to reject refund.',
      });
    },
  });

  const currency = settings?.currency ?? 'PKR';

  return (
    <div>
      <PageHeader
        eyebrow="Billing & Governance"
        title="Refund Requests & Approvals"
        subtitle="Review patient payment refund requests and authorize or decline disbursements."
      />

      <BillingSubNav />

      <div className="mb-5 flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-[#1E323D] dark:bg-[#111E26]">
        <select
          aria-label="Filter refunds by status"
          value={statusFilter}
          onChange={(e) => {
            const next = new URLSearchParams(searchParams);
            if (e.target.value) next.set('status', e.target.value);
            else next.delete('status');
            next.delete('page');
            setSearchParams(next);
          }}
          className="rounded-lg border border-slate-300 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 focus:border-teal-500 focus:outline-none dark:border-[#1E323D] dark:bg-[#0D181F] dark:text-slate-100"
        >
          <option value="">All Refund Requests</option>
          <option value="pending">Pending Approval</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      {isLoading ? (
        <LoadingState message="Loading refund requests..." />
      ) : isError ? (
        <ErrorState title="Failed to load refunds" error={error} onRetry={() => void refetch()} />
      ) : !data || data.items.length === 0 ? (
        <EmptyState
          title="No refund requests found"
          description="Refund requests submitted from paid or partially paid invoices will appear here."
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-[#1E323D] dark:bg-[#111E26]">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm dark:divide-[#1E323D]">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:bg-[#0D181F] dark:text-slate-400">
                <tr>
                  <th className="px-5 py-3.5">Refund #</th>
                  <th className="px-5 py-3.5">Payment / Invoice</th>
                  <th className="px-5 py-3.5">Reason</th>
                  <th className="px-5 py-3.5 text-right">Amount</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-[#1E323D]">
                {data.items.map((ref) => {
                  const statusKey = (ref.status || 'pending').toLowerCase();
                  return (
                    <tr key={`${ref.payment_id}-${ref.id}`}>
                      <td className="px-5 py-3.5 font-mono text-xs font-bold text-teal-600 dark:text-teal-400">
                        {ref.refund_number ?? `REF-${String(ref.id).padStart(5, '0')}`}
                      </td>
                      <td className="px-5 py-3.5 text-xs">
                        <p className="font-mono font-semibold text-slate-900 dark:text-white">
                          {ref.payment_number ?? `PAY-${ref.payment_id}`}
                        </p>
                        {ref.invoice_number && (
                          <p className="font-mono text-slate-500">
                            {ref.invoice_number}
                            {ref.patient_name ? ` · ${ref.patient_name}` : ''}
                          </p>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-xs text-slate-600 dark:text-slate-300">
                        {ref.reason}
                      </td>
                      <td className="px-5 py-3.5 text-right font-mono text-xs font-bold text-slate-900 dark:text-white">
                        {currency} {Number(ref.amount ?? 0).toLocaleString()}
                      </td>
                      <td className="px-5 py-3.5">
                        <Badge tone={REFUND_TONES[statusKey] ?? 'neutral'}>
                          {statusKey.charAt(0).toUpperCase() + statusKey.slice(1)}
                        </Badge>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        {statusKey === 'pending' && canApprove ? (
                          <div className="inline-flex items-center justify-end gap-2">
                            <Button
                              type="button"
                              size="sm"
                              isLoading={approveMutation.isPending}
                              onClick={() => approveMutation.mutate(Number(ref.payment_id))}
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Approve
                            </Button>
                            <Button
                              type="button"
                              variant="danger"
                              size="sm"
                              onClick={() => {
                                setRejectReason('');
                                setRejectTarget(ref);
                              }}
                            >
                              <XCircle className="h-3.5 w-3.5" />
                              Reject
                            </Button>
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <Pagination
            meta={data.meta}
            onPageChange={(p) => {
              const next = new URLSearchParams(searchParams);
              next.set('page', String(p));
              setSearchParams(next);
            }}
          />
        </div>
      )}

      <Modal
        isOpen={Boolean(rejectTarget)}
        onClose={() => setRejectTarget(null)}
        title="Reject Refund Request"
        footer={
          <>
            <Button type="button" variant="secondary" onClick={() => setRejectTarget(null)}>
              Cancel
            </Button>
            <Button
              type="button"
              variant="danger"
              isLoading={rejectMutation.isPending}
              onClick={() =>
                rejectTarget &&
                rejectMutation.mutate({
                  paymentId: Number(rejectTarget.payment_id),
                  reason: rejectReason,
                })
              }
            >
              Confirm Rejection
            </Button>
          </>
        }
      >
        <div>
          <label
            htmlFor="reject_refund_reason"
            className="block text-xs font-medium text-slate-700 dark:text-slate-300"
          >
            Rejection Note (Optional)
          </label>
          <textarea
            id="reject_refund_reason"
            rows={2}
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-teal-500 focus:outline-none dark:border-[#1E323D] dark:bg-[#13222B] dark:text-slate-100"
          />
        </div>
      </Modal>
    </div>
  );
}