import { useState } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Edit2, Plus, RotateCcw, Search, Tag } from 'lucide-react';
import {
  createPriceListItem,
  fetchPriceList,
  getPriceItemAmount,
  getPriceItemCode,
  isPriceItemActive,
  updatePriceListItem,
  type PriceListItem,
} from '@/api/billing';
import { fetchSettings } from '@/api/settings';
import { NormalizedApiError } from '@/api/client';
import { useAuth } from '@/features/auth/hooks/useAuth';
import {
  PRICE_CATEGORIES,
  type PriceListFormValues,
} from '@/features/billing/schemas/priceListSchema';
import { PriceListFormModal } from '@/features/billing/components/PriceListFormModal';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/Button';
import { Badge, type BadgeTone } from '@/components/ui/Badge';
import { LoadingState } from '@/components/ui/LoadingState';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { Pagination } from '@/components/ui/Pagination';
import { useDebounce } from '@/hooks/useDebounce';
import { useToast } from '@/app/toast/toastStore';

const CATEGORY_TONES: Record<string, BadgeTone> = {
  consultation: 'teal',
  laboratory: 'amber',
  radiology: 'neutral',
  procedure: 'emerald',
  pharmacy: 'rose',
  room: 'teal',
  other: 'neutral',
};

function formatCategoryLabel(category: string): string {
  const match = PRICE_CATEGORIES.find((c) => c.value === category.toLowerCase());
  if (match) return match.label;
  return category.charAt(0).toUpperCase() + category.slice(1);
}

export function PriceListPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { hasPermission } = useAuth();

  const isAdminArea = location.pathname.startsWith('/admin');
  const canViewSettings = hasPermission('settings.view');

  const page = Number(searchParams.get('page') ?? '1');
  const qParam = searchParams.get('q') ?? '';
  const categoryFilter = searchParams.get('category') ?? '';
  const statusFilter = searchParams.get('status') ?? '';

  const [searchInput, setSearchInput] = useState(qParam);
  const debouncedSearch = useDebounce(searchInput, 350);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<PriceListItem | null>(null);
  const [formBannerError, setFormBannerError] = useState<string | null>(null);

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
    enabled: canViewSettings,
    staleTime: 5 * 60 * 1000,
    retry: false,
  });

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: [
      'price-list',
      { page, q: debouncedSearch, category: categoryFilter, status: statusFilter },
    ],
    queryFn: () =>
      fetchPriceList({
        page,
        per_page: 15,
        q: debouncedSearch,
        category: categoryFilter,
        is_active: statusFilter === 'active' ? '1' : statusFilter === 'inactive' ? '0' : '',
      }),
  });

  const saveMutation = useMutation({
    mutationFn: (values: PriceListFormValues) => {
      const payload = {
        code: values.code ? values.code.toUpperCase() : null,
        name: values.name,
        category: values.category,
        unit_price: values.unit_price,
        tax_applicable: values.tax_applicable,
        description: values.description || null,
        is_active: values.is_active,
      };
      return editingItem
        ? updatePriceListItem(editingItem.id, payload)
        : createPriceListItem(payload);
    },
    onSuccess: (saved) => {
      setFormBannerError(null);
      setModalOpen(false);
      toast({
        variant: 'success',
        title: editingItem ? 'Price item updated' : 'Price item created',
        description: `${saved.name} has been saved to the hospital tariff list.`,
      });
      void queryClient.invalidateQueries({ queryKey: ['price-list'] });
    },
    onError: (err) => {
      if (err instanceof NormalizedApiError && err.status !== 422) {
        setFormBannerError(err.message);
      }
    },
  });

  const toggleStatusMutation = useMutation({
    mutationFn: (item: PriceListItem) =>
      updatePriceListItem(item.id, { is_active: !isPriceItemActive(item) }),
    onSuccess: (updated) => {
      toast({
        variant: 'success',
        title: isPriceItemActive(updated) ? 'Service activated' : 'Service deactivated',
        description: `${updated.name} status updated.`,
      });
      void queryClient.invalidateQueries({ queryKey: ['price-list'] });
    },
    onError: (err) => {
      toast({
        variant: 'error',
        title: 'Status update failed',
        description: err instanceof NormalizedApiError ? err.message : 'Unable to update status.',
      });
    },
  });

  const openCreateModal = () => {
    setEditingItem(null);
    setFormBannerError(null);
    saveMutation.reset();
    setModalOpen(true);
  };

  const openEditModal = (item: PriceListItem) => {
    setEditingItem(item);
    setFormBannerError(null);
    saveMutation.reset();
    setModalOpen(true);
  };

  // Client-side filter fallback if backend ignores filter parameters
  const visibleItems = (data?.items ?? []).filter((item) => {
    if (categoryFilter && item.category?.toLowerCase() !== categoryFilter.toLowerCase()) {
      return false;
    }
    const active = isPriceItemActive(item);
    if (statusFilter === 'active' && !active) return false;
    if (statusFilter === 'inactive' && active) return false;
    if (debouncedSearch.trim()) {
      const needle = debouncedSearch.trim().toLowerCase();
      const haystack = [item.name, getPriceItemCode(item), item.category, item.description]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(needle)) return false;
    }
    return true;
  });

  const currency = settings?.currency ?? 'PKR';

  return (
    <div>
      <PageHeader
        eyebrow={isAdminArea ? 'Admin · Billing Master Data' : 'Finance & Billing · Tariffs'}
        title="Hospital Price List"
        subtitle="Manage billable service tariffs, diagnostic test fees, procedures, and active billing availability."
        actions={
          <Button onClick={openCreateModal}>
            <Plus className="h-4 w-4" />
            New Price Item
          </Button>
        }
      />

      {/* Search & Filter Bar */}
      <div className="mb-5 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-[#1E323D] dark:bg-[#111E26]">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="relative md:col-span-6">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => {
                setSearchInput(e.target.value);
                updateParam('q', e.target.value);
              }}
              placeholder="Search service by code, name, or description..."
              aria-label="Search price list"
              className="block w-full rounded-lg border border-slate-300 bg-slate-50 py-2 pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-500 focus:bg-white focus:outline-none dark:border-[#1E323D] dark:bg-[#0D181F] dark:text-slate-100"
            />
          </div>

          <div className="relative md:col-span-3">
            <Tag className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <select
              aria-label="Filter by category"
              value={categoryFilter}
              onChange={(e) => updateParam('category', e.target.value)}
              className="block w-full rounded-lg border border-slate-300 bg-slate-50 py-2 pl-10 pr-3.5 text-sm text-slate-900 focus:border-teal-500 focus:outline-none dark:border-[#1E323D] dark:bg-[#0D181F] dark:text-slate-100"
            >
              <option value="">All Categories</option>
              {PRICE_CATEGORIES.map((cat) => (
                <option key={cat.value} value={cat.value}>
                  {cat.label}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) => updateParam('status', e.target.value)}
              className="block w-full rounded-lg border border-slate-300 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 focus:border-teal-500 focus:outline-none dark:border-[#1E323D] dark:bg-[#0D181F] dark:text-slate-100"
            >
              <option value="">All Statuses</option>
              <option value="active">Active Only</option>
              <option value="inactive">Inactive Only</option>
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

      {/* Price List Table */}
      {isLoading ? (
        <LoadingState message="Loading hospital price list..." />
      ) : isError ? (
        <ErrorState
          title="Failed to load price list"
          error={error}
          onRetry={() => void refetch()}
        />
      ) : !data || visibleItems.length === 0 ? (
        <EmptyState
          title="No price list items found"
          description="Add your first hospital service, lab test, or procedure tariff to begin invoicing."
          action={
            <Button onClick={openCreateModal}>
              <Plus className="h-4 w-4" />
              New Price Item
            </Button>
          }
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-[#1E323D] dark:bg-[#111E26]">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm dark:divide-[#1E323D]">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:bg-[#0D181F] dark:text-slate-400">
                <tr>
                  <th className="px-5 py-3.5">Code</th>
                  <th className="px-5 py-3.5">Service / Charge Item</th>
                  <th className="px-5 py-3.5">Category</th>
                  <th className="px-5 py-3.5 text-right">Unit Price</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-[#1E323D]">
                {visibleItems.map((item) => {
                  const active = isPriceItemActive(item);
                  const categoryKey = (item.category || 'other').toLowerCase();
                  return (
                    <tr
                      key={item.id}
                      className="transition hover:bg-slate-50/70 dark:hover:bg-[#15242D]"
                    >
                      <td className="px-5 py-3.5 font-mono text-xs font-semibold text-teal-600 dark:text-teal-400">
                        {getPriceItemCode(item)}
                      </td>
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-slate-900 dark:text-white">{item.name}</p>
                        {item.description && (
                          <p className="mt-0.5 line-clamp-1 text-xs text-slate-500 dark:text-slate-400">
                            {item.description}
                          </p>
                        )}
                      </td>
                      <td className="px-5 py-3.5">
                        <Badge tone={CATEGORY_TONES[categoryKey] ?? 'neutral'}>
                          {formatCategoryLabel(item.category || 'other')}
                        </Badge>
                      </td>
                      <td className="px-5 py-3.5 text-right font-mono text-sm font-bold text-slate-900 dark:text-white">
                        {currency} {getPriceItemAmount(item).toLocaleString()}
                      </td>
                      <td className="px-5 py-3.5">
                        <Badge tone={active ? 'emerald' : 'neutral'}>
                          {active ? 'Active' : 'Inactive'}
                        </Badge>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex items-center justify-end gap-2">
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            disabled={toggleStatusMutation.isPending}
                            onClick={() => toggleStatusMutation.mutate(item)}
                          >
                            {active ? 'Deactivate' : 'Activate'}
                          </Button>
                          <Button
                            type="button"
                            variant="secondary"
                            size="sm"
                            onClick={() => openEditModal(item)}
                          >
                            <Edit2 className="h-3.5 w-3.5" />
                            Edit
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {!categoryFilter && !statusFilter && !debouncedSearch && (
            <Pagination meta={data.meta} onPageChange={(p) => updateParam('page', String(p))} />
          )}
        </div>
      )}

      <PriceListFormModal
        isOpen={modalOpen}
        editingItem={editingItem}
        currency={currency}
        isSubmitting={saveMutation.isPending}
        serverError={saveMutation.error}
        bannerMessage={formBannerError}
        onClose={() => setModalOpen(false)}
        onSubmitValues={(vals) => {
          setFormBannerError(null);
          saveMutation.mutate(vals);
        }}
      />
    </div>
  );
}