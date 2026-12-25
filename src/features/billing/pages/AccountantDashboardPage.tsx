import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowUpRight,
  Banknote,
  Clock,
  FilePlus2,
  Receipt,
  TrendingUp,
} from 'lucide-react';
import {
  fetchAccountantDashboardSummary,
  fetchExpenses,
  fetchInvoices,
  getExpenseNumber,
  getInvoiceBalance,
  getInvoiceNumber,
  isExpenseVoided,
} from '@/api/billing';
import { fetchSettings } from '@/api/settings';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { LoadingState } from '@/components/ui/LoadingState';
import { ErrorState } from '@/components/ui/ErrorState';

export function AccountantDashboardPage() {
  const { hasPermission } = useAuth();
  const todayIso = new Date().toISOString().slice(0, 10);

  const { data: settings } = useQuery({
    queryKey: ['settings'],
    queryFn: fetchSettings,
    enabled: hasPermission('settings.view'),
    staleTime: 5 * 60 * 1000,
    retry: false,
  });

  const summaryQuery = useQuery({
    queryKey: ['accountant-dashboard', todayIso],
    queryFn: () => fetchAccountantDashboardSummary(todayIso),
  });

  const pendingInvoicesQuery = useQuery({
    queryKey: ['invoices', 'dashboard-pending'],
    queryFn: () => fetchInvoices({ page: 1, per_page: 5, status: 'issued' }),
  });

  const recentExpensesQuery = useQuery({
    queryKey: ['expenses', 'dashboard-recent'],
    queryFn: () => fetchExpenses({ page: 1, per_page: 5 }),
  });

  if (summaryQuery.isLoading) {
    return <LoadingState message="Reconciling hospital financial summary..." />;
  }

  if (summaryQuery.isError || !summaryQuery.data) {
    return (
      <ErrorState
        title="Unable to load accountant dashboard"
        error={summaryQuery.error}
        onRetry={() => void summaryQuery.refetch()}
      />
    );
  }

  const currency = settings?.currency ?? 'PKR';
  const summary = summaryQuery.data;

  const kpiCards = [
    {
      label: 'Total Revenue',
      value: `${currency} ${summary.total_revenue.toLocaleString()}`,
      helper: 'Collected across all paid & partially paid bills',
      to: '/finance/invoices?status=paid',
      icon: TrendingUp,
      accent: 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/15',
    },
    {
      label: "Today's Collections",
      value: `${currency} ${summary.todays_collections.toLocaleString()}`,
      helper: `Payments settled on ${todayIso}`,
      to: `/finance/invoices?date_from=${todayIso}&date_to=${todayIso}`,
      icon: Banknote,
      accent: 'text-teal-600 dark:text-teal-400 bg-teal-500/15',
    },
    {
      label: 'Pending Bills',
      value: `${currency} ${summary.pending_bills_amount.toLocaleString()}`,
      helper: `${summary.pending_bills_count} open issued invoice(s)`,
      to: '/finance/invoices?status=issued',
      icon: Clock,
      accent: 'text-amber-600 dark:text-amber-400 bg-amber-500/15',
    },
    {
      label: 'Expenses',
      value: `${currency} ${summary.total_expenses.toLocaleString()}`,
      helper: 'Recorded operational expenditures',
      to: '/finance/expenses?status=recorded',
      icon: Receipt,
      accent: 'text-rose-600 dark:text-rose-400 bg-rose-500/15',
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Finance & Billing Workspace"
        title="Accountant Financial Overview"
        subtitle="Real-time hospital collections, open receivables, and operational expense ledger."
        actions={
          <div className="flex flex-wrap gap-2.5">
            <Link to="/finance/expenses">
              <Button variant="secondary">
                <Receipt className="h-4 w-4" />
                Manage Expenses
              </Button>
            </Link>
            <Link to="/finance/invoices/new">
              <Button>
                <FilePlus2 className="h-4 w-4" />
                New Invoice
              </Button>
            </Link>
          </div>
        }
      />

      {/* 4 Interactive KPI Cards Linked to Filtered Lists */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              to={card.to}
              className="group rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-teal-500/60 hover:shadow-md dark:border-[#1E323D] dark:bg-[#111E26] dark:hover:border-teal-500/50"
            >
              <div className="flex items-center justify-between">
                <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${card.accent}`}>
                  <Icon className="h-4 w-4" />
                </div>
                <ArrowUpRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-teal-600 dark:group-hover:text-teal-400" />
              </div>

              <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {card.label}
              </p>
              <p className="mt-1 font-mono text-xl font-bold text-slate-900 dark:text-white">
                {card.value}
              </p>
              <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">{card.helper}</p>
            </Link>
          );
        })}
      </div>

      {/* Bottom Two-Column Preview: Pending Bills + Recent Expenses */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Open Pending Invoices */}
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-[#1E323D] dark:bg-[#111E26]">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5 dark:border-[#1E323D]">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              Open Pending Bills
            </h2>
            <Link
              to="/finance/invoices?status=issued"
              className="text-xs font-semibold text-teal-600 hover:underline dark:text-teal-400"
            >
              View All
            </Link>
          </div>

          <div className="divide-y divide-slate-200 dark:divide-[#1E323D]">
            {(pendingInvoicesQuery.data?.items ?? []).length === 0 ? (
              <p className="px-5 py-6 text-xs text-slate-500 dark:text-slate-400">
                No pending issued bills right now.
              </p>
            ) : (
              (pendingInvoicesQuery.data?.items ?? []).map((inv) => (
                <Link
                  key={inv.id}
                  to={`/finance/invoices/${inv.id}`}
                  className="flex items-center justify-between px-5 py-3 text-xs transition hover:bg-slate-50/80 dark:hover:bg-[#15242D]"
                >
                  <div>
                    <p className="font-mono font-bold text-teal-600 dark:text-teal-400">
                      {getInvoiceNumber(inv)}
                    </p>
                    <p className="text-slate-600 dark:text-slate-300">
                      {inv.patient?.full_name ?? inv.patient?.name ?? `Patient #${inv.patient_id}`}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-mono font-bold text-slate-900 dark:text-white">
                      {currency} {getInvoiceBalance(inv).toLocaleString()}
                    </p>
                    <Badge tone="amber">Due</Badge>
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>

        {/* Recent Expenses */}
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-[#1E323D] dark:bg-[#111E26]">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5 dark:border-[#1E323D]">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              Recent Expenses
            </h2>
            <Link
              to="/finance/expenses"
              className="text-xs font-semibold text-teal-600 hover:underline dark:text-teal-400"
            >
              View All
            </Link>
          </div>

          <div className="divide-y divide-slate-200 dark:divide-[#1E323D]">
            {(recentExpensesQuery.data?.items ?? []).length === 0 ? (
              <p className="px-5 py-6 text-xs text-slate-500 dark:text-slate-400">
                No operational expenses recorded yet.
              </p>
            ) : (
              (recentExpensesQuery.data?.items ?? []).map((exp) => (
                <div
                  key={exp.id}
                  className="flex items-center justify-between px-5 py-3 text-xs"
                >
                  <div>
                    <p className="font-mono font-bold text-slate-900 dark:text-white">
                      {getExpenseNumber(exp)} · {exp.description}
                    </p>
                    <p className="text-slate-500 dark:text-slate-400">
                      {(exp.expense_date ?? '').slice(0, 10)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-mono font-bold text-slate-900 dark:text-white">
                      {currency} {Number(exp.amount ?? 0).toLocaleString()}
                    </p>
                    <Badge tone={isExpenseVoided(exp) ? 'rose' : 'emerald'}>
                      {isExpenseVoided(exp) ? 'Voided' : 'Recorded'}
                    </Badge>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}