import { useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Edit2, Eye, FileDown, Plus, RotateCcw, Search } from 'lucide-react';
import {
  downloadInvoicePdf,
  fetchInvoices,
  formatInvoiceStatusLabel,
  getInvoiceBalance,
  getInvoiceNumber,
  getInvoiceTotal,
  INVOICE_STATUS_TONES,
  isInvoiceEditable,
  type InvoiceRecord,
} from '@/api/billing';
import { fetchSettings } from '@/api/settings';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { PageHeader } from '@/components/layout/PageHeader';
import { BillingSubNav } from '@/features/billing/components/BillingSubNav';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { LoadingState } from '@/components/ui/LoadingState';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { Pagination } from '@/components/ui/Pagination';
import { useDebounce } from '@/hooks/useDebounce';
import { useToast } from '@/app/toast/toastStore';


export function InvoicesListPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const { hasPermission } = useAuth();
  const { toast } = useToast();

  const isAdmin = location.pathname.startsWith('/admin');
  const isReception = location.pathname.startsWith('/reception');
  const baseInvoicesPath = isAdmin
    ? '/admin/billing/invoices'
    : isReception
      ? '/reception/invoices'
      : '/finance/invoices';

  const page = Number(searchParams.get('page') ?? '1');
  const qParam = searchParams.get('q') ?? '';
  const statusFilter = searchParams.get('status') ?? '';
  const dateFrom = searchParams.get('date_from') ?? '';
  const dateTo = searchParams.get('date_to') ?? '';

  const [searchInput, setSearchInput] = useState(qParam);
  const debouncedSearch = useDebounce(searchInput, 350);
  const [downloadingId, setDownloadingId] = useState<number | null>(null);

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== 'page') next.delete('page');
    setSearchParams(next);
  };

  const resetFilters = () => {
    setSearchInput('');
    setSearchParams(new URLSearchParams());
  };

  const { data: settings } = useQuery({
    queryKey: ['settings'],
    queryFn: fetchSettings,
    enabled: hasPermission('settings.view'),
    staleTime: 5 * 60 * 1000,
    retry: false,
  });

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: [
      'invoices',
      { page, q: debouncedSearch, status: statusFilter, date_from: dateFrom, date_to: dateTo },
    ],
    queryFn: () =>
      fetchInvoices({
        page,
        per_page: 15,
        q: debouncedSearch,
        status: statusFilter === 'open' ? '' : statusFilter,
        date_from: dateFrom,
        date_to: dateTo,
      }),
  });

  const handlePdfDownload = async (inv: InvoiceRecord) => {
    try {
      setDownloadingId(inv.id);
      await downloadInvoicePdf(inv.id, `${getInvoiceNumber(inv)}.pdf`);
    } catch {
      toast({
        variant: 'error',
        title: 'PDF download failed',
        description: 'Unable to generate invoice PDF right now.',
      });
    } finally {
      setDownloadingId(null);
    }
  };

  const currency = settings?.currency ?? 'PKR';

  const visibleInvoices = (data?.items ?? []).filter((inv) => {
    if (statusFilter === 'open') {
      const s = (inv.status || 'draft').toLowerCase();
      return s === 'issued' || s === 'partially_paid';
    }
    return true;
  });

  return (
    <div>
      <PageHeader
        eyebrow={
          isAdmin
            ? 'Admin · Billing & Revenue'
            : isReception
              ? 'Reception · Front-Desk Billing'
              : 'Finance · Invoices'
        }
        title="Patient Invoices"
        subtitle="Create itemized draft invoices, issue finalized bills, track balances, and download PDF statements."
        actions={
          <Link to={`${baseInvoicesPath}/new`}>
            <Button>
              <Plus className="h-4 w-4" />
              New Invoice
            </Button>
          </Link>
        }
      />

      <BillingSubNav />

      {/* Filter Bar: Patient/Invoice Search, Status, Date Range */}
      <div className="mb-5 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-[#1E323D] dark:bg-[#111E26]">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="relative md:col-span-4">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => {
                setSearchInput(e.target.value);
                updateParam('q', e.target.value);
              }}
              placeholder="Filter by patient name, MRN, or INV#..."
              aria-label="Filter by patient or invoice"
              className="block w-full rounded-lg border border-slate-300 bg-slate-50 py-2 pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-500 focus:bg-white focus:outline-none dark:border-[#1E323D] dark:bg-[#0D181F] dark:text-slate-100"
            />
          </div>

          <div className="md:col-span-3">
            <select
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) => updateParam('status', e.target.value)}
              className="block w-full rounded-lg border border-slate-300 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 focus:border-teal-500 focus:outline-none dark:border-[#1E323D] dark:bg-[#0D181F] dark:text-slate-100"
            >
              <option value="">All Statuses</option>
              <option value="open">Open / Unpaid (Issued &amp; Partial)</option>
              <option value="draft">Draft</option>
              <option value="issued">Issued</option>
              <option value="partially_paid">Partially Paid</option>
              <option value="paid">Paid</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <input
              type="date"
              aria-label="Date from"
              value={dateFrom}
              onChange={(e) => updateParam('date_from', e.target.value)}
              className="block w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 font-mono text-xs text-slate-900 focus:border-teal-500 focus:outline-none dark:border-[#1E323D] dark:bg-[#0D181F] dark:text-slate-100"
            />
          </div>

          <div className="md:col-span-2">
            <input
              type="date"
              aria-label="Date to"
              value={dateTo}
              onChange={(e) => updateParam('date_to', e.target.value)}
              className="block w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 font-mono text-xs text-slate-900 focus:border-teal-500 focus:outline-none dark:border-[#1E323D] dark:bg-[#0D181F] dark:text-slate-100"
            />
          </div>

          <div className="flex items-center justify-end md:col-span-1">
            {(searchInput || statusFilter || dateFrom || dateTo) && (
              <Button variant="secondary" size="sm" onClick={resetFilters} title="Reset filters">
                <RotateCcw className="h-3.5 w-3.5" />
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Invoices Table */}
      {isLoading ? (
        <LoadingState message="Loading invoices..." />
      ) : isError ? (
        <ErrorState title="Failed to load invoices" error={error} onRetry={() => void refetch()} />
      ) : !data || visibleInvoices.length === 0 ? (
        <EmptyState
          title="No invoices found"
          description="Create a new itemized patient invoice or adjust your status/date filters."
          action={
            <Link to={`${baseInvoicesPath}/new`}>
              <Button>
                <Plus className="h-4 w-4" />
                New Invoice
              </Button>
            </Link>
          }
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-[#1E323D] dark:bg-[#111E26]">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm dark:divide-[#1E323D]">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:bg-[#0D181F] dark:text-slate-400">
                <tr>
                  <th className="px-5 py-3.5">Invoice #</th>
                  <th className="px-5 py-3.5">Patient</th>
                  <th className="px-5 py-3.5">Date</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Total</th>
                  <th className="px-5 py-3.5 text-right">Balance Due</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-[#1E323D]">
                {visibleInvoices.map((inv) => {
                  const statusKey = (inv.status || 'draft').toLowerCase();
                  const editable = isInvoiceEditable(inv);
                  const dateLabel = (inv.invoice_date ?? inv.created_at ?? '').slice(0, 10) || '—';
                  const patientName =
                    inv.patient?.full_name ?? inv.patient?.name ?? `Patient #${inv.patient_id}`;

                  return (
                    <tr
                      key={inv.id}
                      className="transition hover:bg-slate-50/70 dark:hover:bg-[#15242D]"
                    >
                      <td className="px-5 py-3.5 font-mono text-xs font-bold text-teal-600 dark:text-teal-400">
                        <Link to={`${baseInvoicesPath}/${inv.id}`} className="hover:underline">
                          {getInvoiceNumber(inv)}
                        </Link>
                      </td>
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-slate-900 dark:text-white">{patientName}</p>
                        {inv.patient?.patient_number && (
                          <p className="font-mono text-xs text-slate-500 dark:text-slate-400">
                            {inv.patient.patient_number}
                          </p>
                        )}
                      </td>
                      <td className="px-5 py-3.5 font-mono text-xs text-slate-600 dark:text-slate-300">
                        {dateLabel}
                      </td>
                      <td className="px-5 py-3.5">
                        <Badge tone={INVOICE_STATUS_TONES[statusKey] ?? 'neutral'}>
                          {formatInvoiceStatusLabel(statusKey)}
                        </Badge>
                      </td>
                      <td className="px-5 py-3.5 text-right font-mono text-xs font-bold text-slate-900 dark:text-white">
                        {currency} {getInvoiceTotal(inv).toLocaleString()}
                      </td>
                      <td className="px-5 py-3.5 text-right font-mono text-xs font-semibold text-slate-700 dark:text-slate-300">
                        {statusKey === 'cancelled'
                          ? '—'
                          : `${currency} ${getInvoiceBalance(inv).toLocaleString()}`}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <Link
                            to={`${baseInvoicesPath}/${inv.id}`}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-[#1E323D] dark:bg-[#13222B] dark:text-slate-200 dark:hover:bg-[#192C38]"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            View
                          </Link>

                          {editable && (
                            <Link
                              to={`${baseInvoicesPath}/${inv.id}/edit`}
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-[#1E323D] dark:bg-[#13222B] dark:text-slate-200 dark:hover:bg-[#192C38]"
                            >
                              <Edit2 className="h-3.5 w-3.5" />
                              Edit
                            </Link>
                          )}

                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            isLoading={downloadingId === inv.id}
                            onClick={() => void handlePdfDownload(inv)}
                            title="Download PDF"
                          >
                            <FileDown className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <Pagination meta={data.meta} onPageChange={(p) => updateParam('page', String(p))} />
        </div>
      )}
    </div>
  );
}