import { Link } from 'react-router-dom';
import {
  Award,
  Banknote,
  Building2,
  CalendarCheck,
  CalendarClock,
  Clock,
  Stethoscope,
} from 'lucide-react';
import {
  formatNextSlotLabel,
  formatScheduleDay,
  getDoctorDepartmentName,
  getDoctorDisplayName,
  getDoctorSpecializationName,
  type DoctorRecord,
} from '@/api/doctors';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';

interface DoctorCardProps {
  doctor: DoctorRecord;
  currency?: string;
  actionLabel: string;
  actionHref: string;
  secondaryHref?: string;
  secondaryLabel?: string;
}

export function DoctorCard({
  doctor,
  currency = 'PKR',
  actionLabel,
  actionHref,
  secondaryHref,
  secondaryLabel,
}: DoctorCardProps) {
  const displayName = getDoctorDisplayName(doctor);
  const specializationName = getDoctorSpecializationName(doctor);
  const departmentName = getDoctorDepartmentName(doctor);
  const qualification = doctor.qualifications ?? doctor.qualification;
  const activeSchedules = Array.isArray(doctor.schedules)
    ? doctor.schedules.filter((s) => s && s.is_active !== false)
    : [];
  const nextSlotText = formatNextSlotLabel(doctor.next_available_slot);

  const feeNumeric = Number(doctor.consultation_fee ?? 0);
  const formattedFee = Number.isFinite(feeNumeric)
    ? `${currency} ${feeNumeric.toLocaleString()}`
    : `${currency} ${String(doctor.consultation_fee ?? '0')}`;

  const workingDays = Array.from(
    new Set(activeSchedules.map((s) => formatScheduleDay(s.day_of_week))),
  );
  const firstShift = activeSchedules[0];
  const shiftWindow =
    firstShift &&
    typeof firstShift.start_time === 'string' &&
    typeof firstShift.end_time === 'string'
      ? `${firstShift.start_time.slice(0, 5)} – ${firstShift.end_time.slice(0, 5)}`
      : null;

  return (
    <article className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-teal-500/40 hover:shadow-md dark:border-[#1E323D] dark:bg-[#111E26]">
      <div>
        {/* Top Row: Specialization & License/ID */}
        <div className="flex items-start justify-between gap-2">
          <Badge tone="teal">
            <Stethoscope className="mr-1 h-3 w-3" />
            {specializationName}
          </Badge>
          {(doctor.doctor_number || doctor.license_number) && (
            <span className="font-mono text-[11px] font-semibold text-slate-400 dark:text-slate-500">
              {doctor.doctor_number ?? doctor.license_number}
            </span>
          )}
        </div>

        {/* Doctor Name, Department & Qualifications */}
        <div className="mt-3">
          <h2 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
            {displayName}
          </h2>
          {departmentName && (
            <p className="mt-0.5 flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300">
              <Building2 className="h-3.5 w-3.5 shrink-0 text-slate-400" />
              <span>{departmentName} Department</span>
            </p>
          )}
          {qualification && (
            <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <Award className="h-3.5 w-3.5 shrink-0 text-teal-600 dark:text-teal-400" />
              <span className="truncate">{qualification}</span>
            </p>
          )}
          {doctor.experience_years != null && (
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {doctor.experience_years} {doctor.experience_years === 1 ? 'year' : 'years'} clinical
              experience
            </p>
          )}
        </div>

        {/* Consultation Fee & Weekly Schedule Box */}
        <div className="mt-4 space-y-2.5 rounded-lg border border-slate-200/80 bg-slate-50/70 p-3.5 dark:border-[#1E323D] dark:bg-[#0D181F]">
          <div className="flex items-center justify-between text-xs">
            <span className="inline-flex items-center gap-1.5 font-medium text-slate-600 dark:text-slate-400">
              <Banknote className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
              Consultation Fee
            </span>
            <span className="font-mono text-sm font-bold text-slate-900 dark:text-white">
              {formattedFee}
            </span>
          </div>

          <div className="border-t border-slate-200/80 pt-2.5 dark:border-[#1E323D]">
            <div className="flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1.5 font-medium text-slate-600 dark:text-slate-400">
                <Clock className="h-3.5 w-3.5 text-slate-400" />
                Weekly Schedule
              </span>
              {shiftWindow ? (
                <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                  {shiftWindow}
                </span>
              ) : (
                doctor.slot_duration_minutes && (
                  <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                    {doctor.slot_duration_minutes} min slots
                  </span>
                )
              )}
            </div>

            {workingDays.length > 0 ? (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {workingDays.map((day) => (
                  <span
                    key={day}
                    className="rounded-md border border-slate-200 bg-white px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-700 dark:border-[#1E323D] dark:bg-[#13222B] dark:text-slate-300"
                  >
                    {day}
                  </span>
                ))}
              </div>
            ) : (
              <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">
                View slot calendar for available hours
              </p>
            )}
          </div>
        </div>

        {/* Next Available Slot Highlight */}
        <div
          className={`mt-3 flex items-center justify-between rounded-lg border px-3 py-2 text-xs ${
            nextSlotText
              ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200'
              : 'border-slate-200 bg-slate-50 text-slate-600 dark:border-[#1E323D] dark:bg-[#0D181F] dark:text-slate-400'
          }`}
        >
          <span className="inline-flex items-center gap-1.5 font-medium">
            <CalendarCheck
              className={`h-3.5 w-3.5 shrink-0 ${
                nextSlotText ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400'
              }`}
            />
            Next Slot:
          </span>
          <span className="font-mono font-semibold">{nextSlotText ?? 'Check live calendar'}</span>
        </div>
      </div>

      {/* Card Footer Actions */}
      <div className="mt-4 flex items-center gap-2 border-t border-slate-200 pt-4 dark:border-[#1E323D]">
        <Link to={actionHref} className="flex-1">
          <Button className="w-full" size="sm">
            <CalendarClock className="h-3.5 w-3.5" />
            {actionLabel}
          </Button>
        </Link>

        {secondaryHref && secondaryLabel && (
          <Link to={secondaryHref}>
            <Button variant="secondary" size="sm">
              {secondaryLabel}
            </Button>
          </Link>
        )}
      </div>
    </article>
  );
}