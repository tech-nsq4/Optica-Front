import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  appointmentsService,
  type CreateAppointmentPayload,
  type UpdateAppointmentPayload,
  type ApiApptType,
} from "@/admin/services/appointments.service";

const KEY = ["admin", "appointments"] as const;

// ─── Day board ────────────────────────────────────────────────────────────────

export function useAppointmentsDay(date: string, branchId: number) {
  return useQuery({
    queryKey: [...KEY, "day", date, branchId],
    queryFn:  () => appointmentsService.day(date, branchId),
    enabled:  !!date && branchId > 0,
    staleTime: 1000 * 30,
    refetchInterval: 1000 * 60,
  });
}

// ─── Available slots ──────────────────────────────────────────────────────────

export function useAppointmentSlots(
  examinerId: number,
  date: string,
  _type?: ApiApptType
) {
  return useQuery({
    queryKey: [...KEY, "slots", examinerId, date],
    queryFn:  () => appointmentsService.slots(examinerId, date),
    enabled:  examinerId > 0 && !!date,
    staleTime: 1000 * 30,
    retry: false,
  });
}

// ─── Single ───────────────────────────────────────────────────────────────────

export function useAppointment(id: number | undefined) {
  return useQuery({
    queryKey: [...KEY, id],
    queryFn:  () => appointmentsService.get(id!),
    enabled:  !!id,
    staleTime: 1000 * 30,
  });
}

// ─── Create ───────────────────────────────────────────────────────────────────

export function useCreateAppointment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateAppointmentPayload) =>
      appointmentsService.create(payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  });
}

// ─── Update (status / reschedule) ────────────────────────────────────────────

export function useUpdateAppointment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: UpdateAppointmentPayload }) =>
      appointmentsService.update(id, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  });
}
