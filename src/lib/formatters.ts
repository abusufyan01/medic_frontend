import { format, parseISO } from 'date-fns';
import type { Money } from '@/types/api';

export function formatMoney(amount: Money | number, currency = 'PKR'): string {
  const numeric = typeof amount === 'string' ? parseFloat(amount) : amount;
  if (Number.isNaN(numeric)) return `0.00 ${currency}`;

  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(numeric);
}

export function formatDate(isoDate?: string | null, pattern = 'dd MMM yyyy'): string {
  if (!isoDate) return '—';
  try {
    return format(parseISO(isoDate), pattern);
  } catch {
    return isoDate;
  }
}

export function formatDateTime(isoDate?: string | null, pattern = 'dd MMM yyyy, hh:mm a'): string {
  if (!isoDate) return '—';
  try {
    return format(parseISO(isoDate), pattern);
  } catch {
    return isoDate;
  }
}