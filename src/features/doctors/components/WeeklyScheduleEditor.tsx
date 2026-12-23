import { useState } from 'react';
import { AlertCircle, Clock, Save } from 'lucide-react';
import type { DoctorScheduleBlock, UpsertDoctorScheduleItem } from '@/api/doctors';
import { Button } from '@/components/ui/Button';

interface WeeklyScheduleEditorProps {
  schedules: DoctorScheduleBlock[];
  defaultSlotMinutes?: number;
  isSaving: boolean;
  serverErrorMessage?: string | null;
  onSave: (items: UpsertDoctorScheduleItem[]) => void;
}

const DAYS_OF_WEEK: Array<{ index: number; label: string; short: string }> = [
  { index: 1, label: 'Monday', short: 'Mon' },
  { index: 2, label: 'Tuesday', short: 'Tue' },
  { index: 3, label: 'Wednesday', short: 'Wed' },
  { index: 4, label: 'Thursday', short: 'Thu' },
  { index: 5, label: 'Friday', short: 'Fri' },
  { index: 6, label: 'Saturday', short: 'Sat' },
  { index: 0, label: 'Sunday', short: 'Sun' },
];

const DAY_NAME_TO_INDEX: Record<string, number> = {
  sunday: 0,
  sun: 0,
  monday: 1,
  mon: 1,
  tuesday: 2,
  tue: 2,
  wednesday: 3,
  wed: 3,
  thursday: 4,
  thu: 4,
  friday: 5,
  fri: 5,
  saturday: 6,
  sat: 6,
};

function normalizeDayIndex(day: number | string): number {
  if (typeof day === 'number') return day;
  return DAY_NAME_TO_INDEX[day.trim().toLowerCase()] ?? -1;
}

function buildInitialRows(
  schedules: DoctorScheduleBlock[],
  defaultSlotMinutes: number,
): UpsertDoctorScheduleItem[] {
  if (schedules.length === 0) {
    return DAYS_OF_WEEK.map((d) => ({
      day_of_week: d.index,
      start_time: '09:00',
      end_time: '17:00',
      slot_duration_minutes: defaultSlotMinutes,
      is_active: d.index >= 1 && d.index <= 5,
    }));
  }

  return DAYS_OF_WEEK.map((d) => {
    const existing = schedules.find((s) => normalizeDayIndex(s.day_of_week) === d.index);
    if (existing) {
      return {
        day_of_week: d.index,
        start_time: existing.start_time.slice(0, 5),
        end_time: existing.end_time.slice(0, 5),
        slot_duration_minutes: existing.slot_duration_minutes ?? defaultSlotMinutes,
        is_active: existing.is_active !== false,
      };
    }
    return {
      day_of_week: d.index,
      start_time: '09:00',
      end_time: '17:00',
      slot_duration_minutes: defaultSlotMinutes,
      is_active: false,
    };
  });
}

export function WeeklyScheduleEditor({
  schedules,
  defaultSlotMinutes = 15,
  isSaving,
  serverErrorMessage,
  onSave,
}: WeeklyScheduleEditorProps) {
  const [rows, setRows] = useState<UpsertDoctorScheduleItem[]>(() =>
    buildInitialRows(schedules, defaultSlotMinutes),
  );
  const [validationError, setValidationError] = useState<string | null>(null);

  const updateRow = (
    dayIndex: number,
    patch: Partial<Omit<UpsertDoctorScheduleItem, 'day_of_week'>>,
  ) => {
    setValidationError(null);
    setRows((prev) =>
      prev.map((row) => (row.day_of_week === dayIndex ? { ...row, ...patch } : row)),
    );
  };

  const handleSave = () => {
    for (const row of rows) {
      if (!row.is_active) continue;
      if (!row.start_time || !row.end_time || row.start_time >= row.end_time) {
        const dayMeta = DAYS_OF_WEEK.find((d) => d.index === row.day_of_week);
        setValidationError(
          `${dayMeta?.label ?? 'Selected day'}: End time must be later than start time.`,
        );
        return;
      }
      if (row.slot_duration_minutes < 5 || row.slot_duration_minutes > 120) {
        setValidationError('Slot length must be between 5 and 120 minutes.');
        return;
      }
    }

    setValidationError(null);
    onSave(
      rows.map((r) => ({
        ...r,
        start_time: r.start_time.slice(0, 5),
        end_time: r.end_time.slice(0, 5),
      })),
    );
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-[#1E323D] dark:bg-[#111E26]">
      <div className="flex flex-col gap-3 border-b border-slate-200 pb-4 sm:flex-row sm:items-center sm:justify-between dark:border-[#1E323D]">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-500/15 text-teal-600 dark:text-teal-400">
            <Clock className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Weekly Clinic Availability
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Enable working days and configure shift hours and appointment slot duration.
            </p>
          </div>
        </div>

        <Button type="button" isLoading={isSaving} onClick={handleSave}>
          <Save className="h-4 w-4" />
          Save Weekly Schedule
        </Button>
      </div>

      {(validationError || serverErrorMessage) && (
        <div
          role="alert"
          className="mt-4 flex items-start gap-2.5 rounded-lg border border-rose-500/30 bg-rose-500/10 p-3.5 text-xs text-rose-700 dark:text-rose-300"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
          <span>{validationError ?? serverErrorMessage}</span>
        </div>
      )}

      <div className="mt-4 divide-y divide-slate-200 dark:divide-[#1E323D]">
        {DAYS_OF_WEEK.map((day) => {
          const row = rows.find((r) => r.day_of_week === day.index)!;
          return (
            <div
              key={day.index}
              className={`grid grid-cols-1 items-center gap-3 py-3.5 sm:grid-cols-12 ${
                !row.is_active ? 'opacity-65' : ''
              }`}
            >
              <div className="sm:col-span-3">
                <label className="inline-flex cursor-pointer items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={row.is_active}
                    onChange={(e) => updateRow(day.index, { is_active: e.target.checked })}
                    aria-label={`Enable ${day.label}`}
                    className="h-4 w-4 rounded border-slate-300 text-teal-600 focus:ring-teal-500"
                  />
                  <span className="text-sm font-semibold text-slate-900 dark:text-white">
                    {day.label}
                  </span>
                </label>
              </div>

              <div className="sm:col-span-3">
                <label className="block text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  Start Time
                </label>
                <input
                  type="time"
                  disabled={!row.is_active}
                  value={row.start_time}
                  aria-label={`${day.label} start time`}
                  onChange={(e) => updateRow(day.index, { start_time: e.target.value })}
                  className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-mono text-xs text-slate-900 disabled:bg-slate-100 dark:border-[#1E323D] dark:bg-[#13222B] dark:text-slate-100 dark:disabled:bg-[#0D181F]"
                />
              </div>

              <div className="sm:col-span-3">
                <label className="block text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  End Time
                </label>
                <input
                  type="time"
                  disabled={!row.is_active}
                  value={row.end_time}
                  aria-label={`${day.label} end time`}
                  onChange={(e) => updateRow(day.index, { end_time: e.target.value })}
                  className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-mono text-xs text-slate-900 disabled:bg-slate-100 dark:border-[#1E323D] dark:bg-[#13222B] dark:text-slate-100 dark:disabled:bg-[#0D181F]"
                />
              </div>

              <div className="sm:col-span-3">
                <label className="block text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  Slot Length (mins)
                </label>
                <select
                  disabled={!row.is_active}
                  value={row.slot_duration_minutes}
                  aria-label={`${day.label} slot length`}
                  onChange={(e) =>
                    updateRow(day.index, { slot_duration_minutes: Number(e.target.value) })
                  }
                  className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-mono text-xs text-slate-900 disabled:bg-slate-100 dark:border-[#1E323D] dark:bg-[#13222B] dark:text-slate-100 dark:disabled:bg-[#0D181F]"
                >
                  {[10, 15, 20, 30, 45, 60].map((mins) => (
                    <option key={mins} value={mins}>
                      {mins} mins
                    </option>
                  ))}
                </select>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}