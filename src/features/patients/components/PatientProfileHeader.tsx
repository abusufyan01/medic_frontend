import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Calendar,
  Edit2,
  HeartPulse,
  Mail,
  MapPin,
  Phone,
  PhoneCall,
  ShieldAlert,
  UserX,
} from 'lucide-react';
import { getPatientDisplayName, calculatePatientAge, type PatientRecord } from '@/api/patients';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Can } from '@/features/auth/components/Can';


interface PatientProfileHeaderProps {
  patient: PatientRecord;
  editHref: string;
  onOpenDeactivate: () => void;
}


export function PatientProfileHeader({
  patient,
  editHref,
  onOpenDeactivate,
}: PatientProfileHeaderProps) {
  const displayName = getPatientDisplayName(patient);
  const ageLabel = calculatePatientAge(patient.date_of_birth);
  const isActive = patient.is_active !== false;

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-[#1E323D] dark:bg-[#111E26]">
      {/* Top Identity & Action Row */}
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-5 lg:flex-row lg:items-start lg:justify-between dark:border-[#1E323D]">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="rounded-md bg-teal-500/15 px-2.5 py-1 font-mono text-xs font-bold text-teal-700 dark:text-teal-300">
              {patient.patient_number}
            </span>
            <Badge tone={isActive ? 'emerald' : 'rose'}>
              {isActive ? 'Active Record' : 'Deactivated'}
            </Badge>
            <Badge tone={patient.user_id ? 'sky' : 'neutral'}>
              {patient.user_id ? 'Portal Linked' : 'Walk-in Only'}
            </Badge>
            {patient.blood_group && <Badge tone="rose">Blood: {patient.blood_group}</Badge>}
          </div>

          <div className="flex flex-wrap items-baseline gap-3">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              {displayName}
            </h1>
            <span className="text-sm font-medium text-slate-500 capitalize dark:text-slate-400">
              {patient.gender} · {ageLabel}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5 font-mono">
              <Calendar className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
              DOB: {patient.date_of_birth?.slice(0, 10)}
            </span>
            {patient.national_id && (
              <span className="font-mono">CNIC / ID: {patient.national_id}</span>
            )}
          </div>
        </div>

        {/* Header Actions */}
        <div className="flex flex-wrap items-center gap-2.5">
          <Can permission="patients.update">
            <Link to={editHref}>
              <Button variant="secondary" size="sm">
                <Edit2 className="h-3.5 w-3.5" />
                Edit Profile
              </Button>
            </Link>
          </Can>

          {isActive && (
            <Can permission="patients.deactivate">
              <Button variant="danger" size="sm" onClick={onOpenDeactivate}>
                <UserX className="h-3.5 w-3.5" />
                Deactivate Patient
              </Button>
            </Can>
          )}
        </div>
      </div>

      {/* Contact, Emergency Contact & Clinical Alerts Grid */}
      <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
        {/* Primary Contact */}
        <div className="rounded-lg border border-slate-200/80 bg-slate-50/70 p-4 dark:border-[#1E323D] dark:bg-[#0D181F]">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Primary Contact
          </p>
          <div className="mt-2.5 space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
            <p className="flex items-center gap-2 font-mono font-semibold text-slate-900 dark:text-white">
              <Phone className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
              {patient.phone}
            </p>
            {patient.email && (
              <p className="flex items-center gap-2 truncate">
                <Mail className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                <span className="truncate">{patient.email}</span>
              </p>
            )}
            {(patient.address || patient.city) && (
              <p className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                <span>{[patient.address, patient.city].filter(Boolean).join(', ')}</span>
              </p>
            )}
          </div>
        </div>

        {/* Emergency & Guardian Contact */}
        <div className="rounded-lg border border-slate-200/80 bg-slate-50/70 p-4 dark:border-[#1E323D] dark:bg-[#0D181F]">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Emergency &amp; Guardian Contact
          </p>
          <div className="mt-2.5 space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
            {patient.emergency_contact_name || patient.emergency_contact_phone ? (
              <>
                <p className="font-semibold text-slate-900 dark:text-white">
                  {patient.emergency_contact_name || 'Emergency Contact'}
                  {patient.emergency_contact_relation
                    ? ` (${patient.emergency_contact_relation})`
                    : ''}
                </p>
                {patient.emergency_contact_phone && (
                  <p className="flex items-center gap-2 font-mono">
                    <PhoneCall className="h-3.5 w-3.5 text-amber-500" />
                    {patient.emergency_contact_phone}
                  </p>
                )}
              </>
            ) : (
              <p className="text-slate-400 dark:text-slate-500">No emergency contact recorded</p>
            )}

            {(patient.guardian_name || patient.guardian_phone) && (
              <p className="mt-2 flex items-center gap-1.5 border-t border-slate-200 pt-2 text-[11px] text-amber-700 dark:border-[#1E323D] dark:text-amber-300">
                <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
                <span>
                  Guardian: <strong>{patient.guardian_name}</strong>
                  {patient.guardian_phone ? ` (${patient.guardian_phone})` : ''}
                </span>
              </p>
            )}
          </div>
        </div>

        {/* Clinical Alerts */}
        <div className="rounded-lg border border-slate-200/80 bg-slate-50/70 p-4 dark:border-[#1E323D] dark:bg-[#0D181F]">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Clinical Alerts &amp; Intake Notes
          </p>
          <div className="mt-2.5 space-y-2 text-xs">
            <div className="flex items-start gap-2">
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-500" />
              <div>
                <span className="font-semibold text-slate-700 dark:text-slate-300">Allergies: </span>
                <span className="text-slate-600 dark:text-slate-400">
                  {patient.allergies || 'None reported'}
                </span>
              </div>
            </div>

            <div className="flex items-start gap-2">
              <HeartPulse className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-500" />
              <div>
                <span className="font-semibold text-slate-700 dark:text-slate-300">
                  Conditions:{' '}
                </span>
                <span className="text-slate-600 dark:text-slate-400">
                  {patient.chronic_conditions || 'None reported'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}