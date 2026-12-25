import { useState } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Ban, Paperclip, Plus, RotateCcw, Search } from 'lucide-react';
import {
  createExpense,
  downloadExpenseAttachment,
  fetchExpenses,
  getExpenseCategoryName,
  getExpenseNumber,
  isExpenseVoided,
  voidExpense,
  type ExpenseRecord,
} from '@/api/billing';
import { fetchSettings } from '@/api/settings';
import { NormalizedApiError } from '@/api/client';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { EXPENSE_CATEGORIES } from '@/features/billing/schemas/expenseSchema';
import { ExpenseFormModal } from '@/features/billing/components/ExpenseFormModal';
import { VoidExpenseModal } from '@/features/billing/components/VoidExpenseModal';
import { BillingSubNav } from '@/features/billing/components/BillingSubNav';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { LoadingState } from '@/components/ui/LoadingState';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { Pagination } from '@/components/ui/Pagination';
import { useDebounce } from '@/hooks/useDebounce';
import { useToast } from '@/app/toast/toastStore';

function formatExpenseCategory(cat: unknown): string {
  if (typeof cat !== 'string' || !cat) return 'Operational Expense';
  const match = EXPENSE_CATEGORIES.find((c) => c.value === cat.toLowerCase());
  return match ? match.label : cat.replace(/_/g, ' ');
}

export function ExpensesListPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { hasPermission } = useAuth();

  const isAdmin = location.pathname.startsWith('/admin');
  const page = Number(searchParams.get('page') ?? '1');
  const qParam = searchParams.get('q') ?? '';
  const categoryFilter = searchParams.get('category') ?? '';
  const statusFilter = searchParams.get('status') ?? '';

  const [searchInput, setSearchInput] = useState(qParam);
  const debouncedSearch = useDebounce(searchInput, 350);

  const [createOpen, setCreateOpen] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const [voidTarget, setVoidTarget] = useState<ExpenseRecord | null>(null);
  const [voidError, setVoidError] = useState<string | null>(null);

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
    queryKey: ['expenses', { page, q: debouncedSearch, category: categoryFilter, status: statusFilter }],
    queryFn: () =>
      fetchExpenses({
        page,
        per_page: 15,
        q: debouncedSearch,
        category: categoryFilter,
        status: statusFilter,
      }),
  });

  const createMutation = useMutation({
    mutationFn: createExpense,
    onSuccess: (created) => {
      setCreateOpen(false);
      setCreateError(null);
      toast({
        variant: 'success',
        title: 'Expense recorded',
        description: `${getExpenseNumber(created)} has been added to the ledger.`,
      });
      void queryClient.invalidateQueries({ queryKey: ['expenses'] });
      void queryClient.invalidateQueries({ queryKey: ['accountant-dashboard'] });
    },
    onError: (err) => {
      setCreateError(err instanceof NormalizedApiError ? err.message : 'Unable to save expense.');
    },
  });

  const voidMutation = useMutation({
    mutationFn: ({ id, reason }: { id: number; reason: string }) => voidExpense(id, reason),
    onSuccess: (voided) => {
      setVoidTarget(null);
      setVoidError(null);
      toast({
        variant: 'success',
        title: 'Expense voided',
        description: `${getExpenseNumber(voided)} has been marked void.`,
      });
      void queryClient.invalidateQueries({ queryKey: ['expenses'] });
      void queryClient.invalidateQueries({ queryKey: ['accountant-dashboard'] });
    },
    onError: (err) => {
      setVoidError(err instanceof NormalizedApiError ? err.message : 'Unable to void expense.');
    },
  });

  const currency = settings?.currency ?? 'PKR';

  const visibleItems = (Array.isArray(data?.items) ? data.items : []).filter((exp) => {
    const voided = isExpenseVoided(exp);
    if (statusFilter === 'recorded' && voided) return false;
    if (statusFilter === 'voided' && !voided) return false;
    const catName = getExpenseCategoryName(exp);
    if (categoryFilter && catName.toLowerCase() !== categoryFilter.toLowerCase()) {
      return false;
    }
    return true;
  });

  return (
    <div>
      <PageHeader
        eyebrow={isAdmin ? 'Admin · Operational Outflows' : 'Finance · Expense Ledger'}
        title="Hospital Expenses"
        subtitle="Record supplier bills, utility payments, and operational disbursements with receipt attachments."
        actions={
          <Button
            onClick={() => {
              setCreateError(null);
              setCreateOpen(true);
            }}
          >
            <Plus className="h-4 w-4" />
            Record Expense
          </Button>
        }
      />

      <BillingSubNav />

      {/* Filter Bar */}
      <div className="mb-5 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-[#1E323D] dark:bg-[#111E26]">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="relative md:col-span-5">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => {
                setSearchInput(e.target.value);
                updateParam('q', e.target.value);
              }}
              placeholder="Search expense by voucher #, vendor, or description..."
              aria-label="Search expenses"
              className="block w-full rounded-lg border border-slate-300 bg-slate-50 py-2 pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-500 focus:bg-white focus:outline-none dark:border-[#1E323D] dark:bg-[#0D181F] dark:text-slate-100"
            />
          </div>

          <div className="md:col-span-4">
            <select
              aria-label="Filter by expense category"
              value={categoryFilter}
              onChange={(e) => updateParam('category', e.target.value)}
              className="block w-full rounded-lg border border-slate-300 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 focus:border-teal-500 focus:outline-none dark:border-[#1E323D] dark:bg-[#0D181F] dark:text-slate-100"
            >
              <option value="">All Categories</option>
              {EXPENSE_CATEGORIES.map((cat) => (
                <option key={cat.value} value={cat.value}>
                  {cat.label}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              aria-label="Filter by expense status"
              value={statusFilter}
              onChange={(e) => updateParam('status', e.target.value)}
              className="block w-full rounded-lg border border-slate-300 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 focus:border-teal-500 focus:outline-none dark:border-[#1E323D] dark:bg-[#0D181F] dark:text-slate-100"
            >
              <option value="">All Statuses</option>
              <option value="recorded">Recorded</option>
              <option value="voided">Voided</option>
            </select>
          </div>

          <div className="flex items-center justify-end md:col-span-1">
            {(searchInput || categoryFilter || statusFilter) && (
              <Button variant="secondary" size="sm" onClick={resetFilters} title="Reset filters">
                <RotateCcw className="h-3.5 w-3.5" />
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Expenses Table */}
      {isLoading ? (
        <LoadingState message="Loading hospital expenses..." />
      ) : isError ? (
        <ErrorState title="Failed to load expenses" error={error} onRetry={() => void refetch()} />
      ) : !data || visibleItems.length === 0 ? (
        <EmptyState
          title="No expenses found"
          description="Record a new hospital expense or clear your current category/status filters."
          action={
            <Button onClick={() => setCreateOpen(true)}>
              <Plus className="h-4 w-4" />
              Record Expense
            </Button>
          }
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-[#1E323D] dark:bg-[#111E26]">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm dark:divide-[#1E323D]">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:bg-[#0D181F] dark:text-slate-400">
                <tr>
                  <th className="px-5 py-3.5">Voucher #</th>
                  <th className="px-5 py-3.5">Date</th>
                  <th className="px-5 py-3.5">Category &amp; Description</th>
                  <th className="px-5 py-3.5">Attachment</th>
                  <th className="px-5 py-3.5 text-right">Amount</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-[#1E323D]">
                {visibleItems.map((exp) => {
                  const voided = isExpenseVoided(exp);
                  const hasAttachment = Boolean(exp.attachment_path || exp.attachment_url);
                  return (
                    <tr
                      key={exp.id}
                      className={`transition hover:bg-slate-50/70 dark:hover:bg-[#15242D] ${
                        voided ? 'opacity-65' : ''
                      }`}
                    >
                      <td className="px-5 py-3.5 font-mono text-xs font-bold text-teal-600 dark:text-teal-400">
                        {getExpenseNumber(exp)}
                      </td>
                      <td className="px-5 py-3.5 font-mono text-xs text-slate-600 dark:text-slate-300">
                        {(exp.expense_date ?? '').slice(0, 10) || '—'}
                      </td>
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-slate-900 dark:text-white">
                          {exp.description}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
    {formatExpenseCategory(getExpenseCategoryName(exp))}
    {exp.vendor ? ` · Vendor: ${exp.vendor}` : ''}
  </p>
                      </td>
                      <td className="px-5 py-3.5">
                        {hasAttachment ? (
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => void downloadExpenseAttachment(exp)}
                          >
                            <Paperclip className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
                            <span className="text-xs">Receipt</span>
                          </Button>
                        ) : (
                          <span className="text-xs text-slate-400">None</span>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-right font-mono text-xs font-bold text-slate-900 dark:text-white">
                        {currency} {Number(exp.amount ?? 0).toLocaleString()}
                      </td>
                      <td className="px-5 py-3.5">
                        <Badge tone={voided ? 'rose' : 'emerald'}>
                          {voided ? 'Voided' : 'Recorded'}
                        </Badge>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        {!voided ? (
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setVoidError(null);
                              setVoidTarget(exp);
                            }}
                          >
                            <Ban className="h-3.5 w-3.5 text-rose-500" />
                            <span className="text-xs text-rose-600 dark:text-rose-400">Void</span>
                          </Button>
                        ) : (
                          <span className="text-xs text-slate-400">Voided</span>
                        )}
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

      <ExpenseFormModal
        isOpen={createOpen}
        currency={currency}
        isSubmitting={createMutation.isPending}
        serverErrorMessage={createError}
        onClose={() => setCreateOpen(false)}
        onSubmitExpense={(payload) => {
          setCreateError(null);
          createMutation.mutate(payload);
        }}
      />

      <VoidExpenseModal
        expense={voidTarget}
        currency={currency}
        isSubmitting={voidMutation.isPending}
        serverErrorMessage={voidError}
        onClose={() => setVoidTarget(null)}
        onConfirmVoid={(reason) => {
          if (voidTarget) {
            setVoidError(null);
            voidMutation.mutate({ id: voidTarget.id, reason });
          }
        }}
      />
    </div>
  );
}