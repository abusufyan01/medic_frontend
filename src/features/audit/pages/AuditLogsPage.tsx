import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Eye, RotateCcw } from 'lucide-react';
import { fetchAuditLogs, type AuditLogEntry } from '@/api/auditLogs';
import { PageHeader } from '@/components/layout/PageHeader';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { LoadingState } from '@/components/ui/LoadingState';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { Pagination } from '@/components/ui/Pagination';
import { Modal } from '@/components/ui/Modal';
import { formatDateTime } from '@/lib/formatters';

export function AuditLogsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [selectedLog, setSelectedLog] = useState<AuditLogEntry | null>(null);

  const page = Number(searchParams.get('page') ?? '1');
  const userId = searchParams.get('user_id') ?? '';
  const entityType = searchParams.get('entity_type') ?? '';
  const action = searchParams.get('action') ?? '';
  const from = searchParams.get('from') ?? '';
  const to = searchParams.get('to') ?? '';

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (value) {
      next.set(key, value);
    } else {
      next.delete(key);
    }
    if (key !== 'page') next.delete('page');
    setSearchParams(next);
  };

  const resetFilters = () => {
    setSearchParams(new URLSearchParams());
  };

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['audit-logs', { page, userId, entityType, action, from, to }],
    queryFn: () =>
      fetchAuditLogs({
        page,
        user_id: userId,
        entity_type: entityType,
        action,
        from,
        to,
      }),
  });

  const getActionTone = (act: string) => {
    const lower = act.toLowerCase();
    if (lower.includes('fail') || lower.includes('void') || lower.includes('cancel')) return 'rose';
    if (lower.includes('break_glass') || lower.includes('override')) return 'amber';
    if (lower.includes('create') || lower.includes('login')) return 'emerald';
    return 'teal';
  };

  return (
    <div>
      <PageHeader
        eyebrow="Security & Compliance"
        title="Audit Log Viewer"
        subtitle="Immutable record of authentication events, clinical record views, and financial actions."
        actions={
          <Button variant="secondary" size="sm" onClick={resetFilters}>
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Filters
          </Button>
        }
      />

      {/* Filter Bar */}
      <div className="mb-5 grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-5 dark:border-[#1E323D] dark:bg-[#111E26]">
        <input
          type="text"
          value={userId}
          onChange={(e) => updateParam('user_id', e.target.value)}
          placeholder="User ID..."
          aria-label="Filter by user ID"
          className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 font-mono text-xs text-slate-900 placeholder:text-slate-400 focus:border-teal-500 focus:outline-none dark:border-[#1E323D] dark:bg-[#0D181F] dark:text-slate-100"
        />

        <input
          type="text"
          value={entityType}
          onChange={(e) => updateParam('entity_type', e.target.value)}
          placeholder="Entity (e.g. Patient, Invoice)"
          aria-label="Filter by entity type"
          className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-teal-500 focus:outline-none dark:border-[#1E323D] dark:bg-[#0D181F] dark:text-slate-100"
        />

        <input
          type="text"
          value={action}
          onChange={(e) => updateParam('action', e.target.value)}
          placeholder="Action (e.g. login, update)"
          aria-label="Filter by action"
          className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-teal-500 focus:outline-none dark:border-[#1E323D] dark:bg-[#0D181F] dark:text-slate-100"
        />

        <input
          type="date"
          value={from}
          onChange={(e) => updateParam('from', e.target.value)}
          aria-label="From date"
          className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-teal-500 focus:outline-none dark:border-[#1E323D] dark:bg-[#0D181F] dark:text-slate-100"
        />

        <input
          type="date"
          value={to}
          onChange={(e) => updateParam('to', e.target.value)}
          aria-label="To date"
          className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-teal-500 focus:outline-none dark:border-[#1E323D] dark:bg-[#0D181F] dark:text-slate-100"
        />
      </div>

      {/* Table Content */}
      {isLoading ? (
        <LoadingState message="Loading audit trail..." />
      ) : isError ? (
        <ErrorState
          title="Failed to load audit logs"
          error={error}
          onRetry={() => void refetch()}
        />
      ) : !data || data.items.length === 0 ? (
        <EmptyState
          title="No audit log entries found"
          description="No recorded system events match the active date or entity filters."
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-[#1E323D] dark:bg-[#111E26]">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm dark:divide-[#1E323D]">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:bg-[#0D181F] dark:text-slate-400">
                <tr>
                  <th className="px-5 py-3.5">Timestamp</th>
                  <th className="px-5 py-3.5">Actor</th>
                  <th className="px-5 py-3.5">Action</th>
                  <th className="px-5 py-3.5">Entity</th>
                  <th className="px-5 py-3.5">IP / Reason</th>
                  <th className="px-5 py-3.5 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-[#1E323D]">
                {data.items.map((log) => (
                  <tr
                    key={log.id}
                    className="transition hover:bg-slate-50/70 dark:hover:bg-[#15242D]"
                  >
                    <td className="whitespace-nowrap px-5 py-3.5 font-mono text-xs text-slate-600 dark:text-slate-300">
                      {formatDateTime(log.created_at)}
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-slate-900 dark:text-white">
                        {log.user?.name ?? (log.user_id ? `User #${log.user_id}` : 'System')}
                      </p>
                      {log.user?.email && (
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {log.user.email}
                        </p>
                      )}
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge tone={getActionTone(log.action)}>{log.action}</Badge>
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs text-slate-700 dark:text-slate-300">
                      {log.entity_type}
                      {log.entity_id ? ` #${log.entity_id}` : ''}
                    </td>
                    <td className="max-w-xs truncate px-5 py-3.5 text-xs text-slate-500 dark:text-slate-400">
                      {log.reason || log.ip_address || '—'}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedLog(log)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-[#1E323D] dark:bg-[#13222B] dark:text-slate-200 dark:hover:bg-[#192C38]"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Inspect
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <Pagination meta={data.meta} onPageChange={(p) => updateParam('page', String(p))} />
        </div>
      )}

      {/* Old vs New Values Modal */}
      <Modal
        isOpen={Boolean(selectedLog)}
        onClose={() => setSelectedLog(null)}
        title={`Audit Entry #${selectedLog?.id} · ${selectedLog?.action}`}
        description={`Recorded at ${formatDateTime(selectedLog?.created_at)}`}
        footer={
          <Button variant="secondary" onClick={() => setSelectedLog(null)}>
            Close
          </Button>
        }
      >
        <div className="space-y-4 text-xs">
          {selectedLog?.reason && (
            <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-amber-800 dark:text-amber-200">
              <span className="font-semibold">Recorded Reason:</span> {selectedLog.reason}
            </div>
          )}

          <div>
            <p className="mb-1 font-semibold text-slate-700 dark:text-slate-300">Old Values</p>
            <pre className="max-h-40 overflow-auto rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-[11px] text-slate-800 dark:border-[#1E323D] dark:bg-[#0D181F] dark:text-slate-200">
              {JSON.stringify(selectedLog?.old_values ?? {}, null, 2)}
            </pre>
          </div>

          <div>
            <p className="mb-1 font-semibold text-slate-700 dark:text-slate-300">New Values</p>
            <pre className="max-h-40 overflow-auto rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-[11px] text-slate-800 dark:border-[#1E323D] dark:bg-[#0D181F] dark:text-slate-200">
              {JSON.stringify(selectedLog?.new_values ?? {}, null, 2)}
            </pre>
          </div>
        </div>
      </Modal>
    </div>
  );
}