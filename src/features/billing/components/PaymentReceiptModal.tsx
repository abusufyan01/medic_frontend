import { useState } from 'react';
import { CheckCircle2, FileDown } from 'lucide-react';
import {
  downloadReceiptPdf,
  getInvoiceNumber,
  type InvoicePaymentSummary,
  type InvoiceRecord,
} from '@/api/billing';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { useToast } from '@/app/toast/toastStore';

interface PaymentReceiptModalProps {
  invoice: InvoiceRecord;
  payment: InvoicePaymentSummary | null;
  currency: string;
  onClose: () => void;
}

export function PaymentReceiptModal({
  invoice,
  payment,
  currency,
  onClose,
}: PaymentReceiptModalProps) {
  const { toast } = useToast();
  const [downloading, setDownloading] = useState(false);

  if (!payment) return null;

  const receiptNo = payment.payment_number ?? `PAY-${String(payment.id).padStart(6, '0')}`;
  const patientName =
    invoice.patient?.full_name ?? invoice.patient?.name ?? `Patient #${invoice.patient_id}`;

  const handleDownload = async () => {
    try {
      setDownloading(true);
      await downloadReceiptPdf(payment.id, `${receiptNo}.pdf`);
    } catch {
      toast({
        variant: 'error',
        title: 'Receipt PDF unavailable',
        description: 'Could not download receipt PDF from the server.',
      });
    } finally {
      setDownloading(false);
    }
  };

  return (
    <Modal
      isOpen={Boolean(payment)}
      onClose={onClose}
      title={`Official Payment Receipt — ${receiptNo}`}
      description="Verified hospital payment voucher"
      footer={
        <>
          <Button type="button" variant="secondary" onClick={onClose}>
            Close
          </Button>
          <Button type="button" isLoading={downloading} onClick={() => void handleDownload()}>
            <FileDown className="h-4 w-4" />
            Download Receipt PDF
          </Button>
        </>
      }
    >
      <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/80 p-4 dark:border-[#1E323D] dark:bg-[#0D181F]">
        <div className="flex items-center justify-between border-b border-slate-200 pb-3 dark:border-[#1E323D]">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Receipt Number
            </p>
            <p className="font-mono text-base font-bold text-teal-600 dark:text-teal-400">
              {receiptNo}
            </p>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Paid
          </span>
        </div>

        <dl className="grid grid-cols-2 gap-3 text-xs">
          <div>
            <dt className="text-slate-400">Invoice Reference</dt>
            <dd className="mt-0.5 font-mono font-semibold text-slate-900 dark:text-white">
              {getInvoiceNumber(invoice)}
            </dd>
          </div>
          <div>
            <dt className="text-slate-400">Patient</dt>
            <dd className="mt-0.5 font-semibold text-slate-900 dark:text-white">{patientName}</dd>
          </div>
          <div>
            <dt className="text-slate-400">Payment Method</dt>
            <dd className="mt-0.5 font-medium capitalize text-slate-800 dark:text-slate-200">
              {payment.payment_method ?? payment.method ?? 'Cash'}
            </dd>
          </div>
          <div>
            <dt className="text-slate-400">Date Recorded</dt>
            <dd className="mt-0.5 font-mono text-slate-800 dark:text-slate-200">
              {(payment.paid_at ?? payment.created_at ?? new Date().toISOString()).slice(0, 10)}
            </dd>
          </div>
          {payment.reference_number && (
            <div className="col-span-2">
              <dt className="text-slate-400">Transaction Reference</dt>
              <dd className="mt-0.5 font-mono text-slate-800 dark:text-slate-200">
                {payment.reference_number}
              </dd>
            </div>
          )}
        </dl>

        <div className="flex items-center justify-between border-t border-slate-200 pt-3 dark:border-[#1E323D]">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Amount Received
          </span>
          <span className="font-mono text-lg font-bold text-emerald-600 dark:text-emerald-400">
            {currency} {Number(payment.amount ?? 0).toLocaleString()}
          </span>
        </div>
      </div>
    </Modal>
  );
}
