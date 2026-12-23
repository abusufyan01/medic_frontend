import { useState, type FormEvent } from 'react';
import { AlertCircle, CalendarOff, Plus, Trash2 } from 'lucide-react';
import type { DoctorLeaveRecord } from '@/api/doctors';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';

interface DoctorLeavesSectionProps {
  leaves: DoctorLeaveRecord[];
  isAdding: boolean;
  deletingId: number | null;
  serverErrorMessage?: string | null;
  onAddLeave: (payload: { start_date: string; end_date: string; reason?: string | null }) => void;
  onRemoveLeave: (leaveId: number) => void;
}

const INPUT_CLASS =
  'mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-teal-500 focus:outline-none dark:border-[#1E323D] dark:bg-[#13222B] dark:text-slate-100';

export function DoctorLeavesSection({
  leaves,
  isAdding,
  deletingId,
  serverErrorMessage,
  onAddLeave,
  onRemoveLeave,
}: DoctorLeavesSectionProps) {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [reason, setReason] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!startDate || !endDate) {
      setLocalError('Both start date and end date are required.');
      return;
    }
    if (endDate < startDate) {
      setLocalError('End date cannot be earlier than start date.');
      return;
    }

    setLocalError(null);
    onAddLeave({
      start_date: startDate,
      end_date: endDate,
      reason: reason.trim() || null,
    });
    setStartDate('');
    setEndDate('');
    setReason('');
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-[#1E323D] dark:bg-[#111E26]">
      <div className="flex items-center gap-2.5 border-b border-slate-200 pb-4 dark:border-[#1E323D]">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-500/15 text-amber-600 dark:text-amber-400">
          <CalendarOff className="h-4 w-4" />
        </div>
        <div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Scheduled Leaves &amp; Time Off
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Block appointment slots across specific leave dates or conferences.
          </p>
        </div>
      </div>

      {(localError || serverErrorMessage) && (
        <div
          role="alert"
          className="mt-4 flex items-start gap-2.5 rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-700 dark:text-rose-300"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
          <span>{localError ?? serverErrorMessage}</span>
        </div>
      )}

      {/* Add Leave Form */}
      <form
        onSubmit={handleSubmit}
        className="mt-4 grid grid-cols-1 gap-3 rounded-lg border border-slate-200/80 bg-slate-50/70 p-4 sm:grid-cols-12 dark:border-[#1E323D] dark:bg-[#0D181F]"
      >
        <div className="sm:col-span-3">
          <label
            htmlFor="leave_start"
            className="block text-[11px] font-medium text-slate-600 dark:text-slate-400"
          >
            Start Date <span className="text-rose-500">*</span>
          </label>
          <input
            id="leave_start"
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className={`${INPUT_CLASS} font-mono`}
          />
        </div>

        <div className="sm:col-span-3">
          <label
            htmlFor="leave_end"
            className="block text-[11px] font-medium text-slate-600 dark:text-slate-400"
          >
            End Date <span className="text-rose-500">*</span>
          </label>
          <input
            id="leave_end"
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className={`${INPUT_CLASS} font-mono`}
          />
        </div>

        <div className="sm:col-span-4">
          <label
            htmlFor="leave_reason"
            className="block text-[11px] font-medium text-slate-600 dark:text-slate-400"
          >
            Reason (Optional)
          </label>
          <input
            id="leave_reason"
            type="text"
            placeholder="e.g. Annual leave, Medical conference"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className={INPUT_CLASS}
          />
        </div>

        <div className="flex items-end sm:col-span-2">
          <Button type="submit" size="sm" className="w-full" isLoading={isAdding}>
            <Plus className="h-3.5 w-3.5" />
            Add Leave
          </Button>
        </div>
      </form>

      {/* Existing Leaves List */}
      <div className="mt-5">
        {leaves.length === 0 ? (
          <p className="rounded-lg border border-dashed border-slate-200 py-6 text-center text-xs text-slate-500 dark:border-[#1E323D] dark:text-slate-400">
            No upcoming or recorded leaves for this doctor.
          </p>
        ) : (
          <div className="divide-y divide-slate-200 rounded-lg border border-slate-200 dark:divide-[#1E323D] dark:border-[#1E323D]">
            {leaves.map((leave) => (
              <div
                key={leave.id}
                className="flex flex-col justify-between gap-3 px-4 py-3 sm:flex-row sm:items-center"
              >
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-slate-900 dark:text-white">
                      {leave.start_date.slice(0, 10)} → {leave.end_date.slice(0, 10)}
                    </span>
                    <Badge tone="amber">{leave.status ?? 'Approved'}</Badge>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {leave.reason || 'Personal / Scheduled time off'}
                  </p>
                </div>

                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  isLoading={deletingId === leave.id}
                  onClick={() => onRemoveLeave(leave.id)}
                  aria-label={`Remove leave ${leave.start_date.slice(0, 10)}`}
                >
                  <Trash2 className="h-3.5 w-3.5 text-rose-500" />
                  <span className="text-xs text-rose-600 dark:text-rose-400">Remove</span>
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}