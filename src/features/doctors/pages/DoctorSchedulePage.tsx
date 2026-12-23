import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft } from 'lucide-react';
import {
  createDoctorLeave,
  deleteDoctorLeave,
  fetchDoctor,
  fetchDoctorLeaves,
  fetchDoctorSchedules,
  fetchMyDoctorProfile,
  getDoctorDisplayName,
  saveDoctorSchedules,
  type UpsertDoctorScheduleItem,
} from '@/api/doctors';
import { NormalizedApiError } from '@/api/client';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { PageHeader } from '@/components/layout/PageHeader';
import { LoadingState } from '@/components/ui/LoadingState';
import { ErrorState } from '@/components/ui/ErrorState';
import { EmptyState } from '@/components/ui/EmptyState';
import { WeeklyScheduleEditor } from '@/features/doctors/components/WeeklyScheduleEditor';
import { DoctorLeavesSection } from '@/features/doctors/components/DoctorLeavesSection';
import { useToast } from '@/app/toast/toastStore';

export function DoctorSchedulePage() {
  const { id } = useParams<{ id?: string }>();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const isAdminRoute = Boolean(id);
  const routeDoctorId = id ? Number(id) : undefined;

  const [scheduleError, setScheduleError] = useState<string | null>(null);
  const [leaveError, setLeaveError] = useState<string | null>(null);
  const [deletingLeaveId, setDeletingLeaveId] = useState<number | null>(null);

  const doctorQuery = useQuery({
    queryKey: ['doctors', 'schedule-target', routeDoctorId ?? 'me'],
    queryFn: () =>
      routeDoctorId ? fetchDoctor(routeDoctorId) : fetchMyDoctorProfile(user?.id),
  });

  const targetDoctorId = doctorQuery.data?.id;

  const schedulesQuery = useQuery({
    queryKey: ['doctors', targetDoctorId, 'schedules'],
    queryFn: () => fetchDoctorSchedules(targetDoctorId!),
    enabled: Boolean(targetDoctorId),
  });

  const leavesQuery = useQuery({
    queryKey: ['doctors', targetDoctorId, 'leaves'],
    queryFn: () => fetchDoctorLeaves(targetDoctorId!),
    enabled: Boolean(targetDoctorId),
  });

  const saveSchedulesMutation = useMutation({
    mutationFn: (items: UpsertDoctorScheduleItem[]) =>
      saveDoctorSchedules(targetDoctorId!, items),
    onSuccess: () => {
      setScheduleError(null);
      toast({
        variant: 'success',
        title: 'Weekly schedule saved',
        description: 'Clinic availability slots have been updated.',
      });
      void queryClient.invalidateQueries({ queryKey: ['doctors', targetDoctorId] });
      void queryClient.invalidateQueries({ queryKey: ['doctors'] });
    },
    onError: (err) => {
      setScheduleError(
        err instanceof NormalizedApiError ? err.message : 'Unable to save weekly schedule.',
      );
    },
  });

  const addLeaveMutation = useMutation({
    mutationFn: (payload: { start_date: string; end_date: string; reason?: string | null }) =>
      createDoctorLeave(targetDoctorId!, payload),
    onSuccess: () => {
      setLeaveError(null);
      toast({
        variant: 'success',
        title: 'Leave added',
        description: 'Doctor unavailability dates have been recorded.',
      });
      void queryClient.invalidateQueries({
        queryKey: ['doctors', targetDoctorId, 'leaves'],
      });
    },
    onError: (err) => {
      setLeaveError(
        err instanceof NormalizedApiError ? err.message : 'Unable to add leave entry.',
      );
    },
  });

  const removeLeaveMutation = useMutation({
    mutationFn: (leaveId: number) => {
      setDeletingLeaveId(leaveId);
      return deleteDoctorLeave(targetDoctorId!, leaveId);
    },
    onSuccess: () => {
      setLeaveError(null);
      toast({
        variant: 'success',
        title: 'Leave removed',
        description: 'Appointment slots for those dates are now reopened.',
      });
      void queryClient.invalidateQueries({
        queryKey: ['doctors', targetDoctorId, 'leaves'],
      });
    },
    onError: (err) => {
      setLeaveError(
        err instanceof NormalizedApiError ? err.message : 'Unable to remove leave entry.',
      );
    },
    onSettled: () => setDeletingLeaveId(null),
  });

  if (doctorQuery.isLoading) {
    return <LoadingState message="Loading doctor schedule..." />;
  }

  if (doctorQuery.isError) {
    return (
      <ErrorState
        title="Unable to load doctor schedule"
        error={doctorQuery.error}
        onRetry={() => void doctorQuery.refetch()}
      />
    );
  }

  if (!doctorQuery.data) {
    return (
      <EmptyState
        title="No Doctor Profile Linked"
        description="Your user account does not have an active doctor profile yet. Ask an Admin to create your doctor profile under Admin → Doctors."
      />
    );
  }


  const doctor = doctorQuery.data;

  return (
    <div className="space-y-6">
      {isAdminRoute && (
        <div>
          <Link
            to="/admin/doctors"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 transition hover:text-teal-600 dark:text-slate-400 dark:hover:text-teal-400"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Doctor Roster
          </Link>
        </div>
      )}

      <PageHeader
        eyebrow={isAdminRoute ? 'Admin · Doctor Schedule Management' : 'Clinical Workspace · My Schedule'}
        title={`${getDoctorDisplayName(doctor)} — Availability & Leaves`}
        subtitle={`${doctor.specialization} · Configure weekly outpatient clinic hours, slot length, and planned leave dates.`}
      />

      <WeeklyScheduleEditor
        key={`${doctor.id}-${(schedulesQuery.data ?? doctor.schedules ?? []).length}`}
        schedules={schedulesQuery.data ?? doctor.schedules ?? []}
        defaultSlotMinutes={doctor.slot_duration_minutes ?? 15}
        isSaving={saveSchedulesMutation.isPending}
        serverErrorMessage={scheduleError}
        onSave={(items) => saveSchedulesMutation.mutate(items)}
      />

      <DoctorLeavesSection
        leaves={leavesQuery.data ?? []}
        isAdding={addLeaveMutation.isPending}
        deletingId={deletingLeaveId}
        serverErrorMessage={leaveError}
        onAddLeave={(payload) => addLeaveMutation.mutate(payload)}
        onRemoveLeave={(leaveId) => removeLeaveMutation.mutate(leaveId)}
      />
    </div>
  );
}