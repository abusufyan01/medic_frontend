import {
  ClipboardList,
  CreditCard,
  FileSpreadsheet,
  RotateCcw,
  Wallet,
} from 'lucide-react';
import {
  DashboardShell,
  type DashboardMetricItem,
  type QuickActionItem,
} from '@/features/dashboard/components/DashboardShell';

const FINANCE_METRICS: DashboardMetricItem[] = [
  { label: 'Collections Today', value: '—', tag: 'NET', icon: Wallet, accent: 'emerald' },
  { label: 'Unpaid & Partial Invoices', value: '—', tag: 'RECEIVABLE', icon: CreditCard, accent: 'amber' },
  { label: 'Pending Refund Approvals', value: '—', tag: 'REVIEW', icon: RotateCcw, accent: 'rose' },
  { label: 'Expenses This Month', value: '—', tag: 'OUTFLOW', icon: ClipboardList, accent: 'indigo' },
];

const FINANCE_ACTIONS: QuickActionItem[] = [
  {
    label: 'Invoices & Payments',
    description: 'Issue invoices, record counter payments, and process refunds.',
    to: '/finance/invoices',
    icon: CreditCard,
  },
  {
    label: 'Hospital Expenses',
    description: 'Log operational expenses by category and payment method.',
    to: '/finance/expenses',
    icon: Wallet,
  },
  {
    label: 'Financial Reports',
    description: 'Generate revenue, aging, and net cashflow statements.',
    to: '/finance/reports',
    icon: FileSpreadsheet,
  },
];

export function FinanceDashboardPage() {
  return (
    <DashboardShell
      eyebrow="Finance Workspace"
      subtitle="Track hospital revenue collections, open patient balances, refunds, and expenses."
      metrics={FINANCE_METRICS}
      quickActions={FINANCE_ACTIONS}
    />
  );
}