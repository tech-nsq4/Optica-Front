import { api } from "@/shared/services/api";

// ─── Types ────────────────────────────────────────────────────────────────────

export type ApiApptStatus = "confirmed" | "booked" | "done" | "absent" | "cancelled" | "in_progress";

// Backend only accepts these two values currently
export type ApiApptType = "exam" | "follow_up";

export interface ApiExaminer {
  id: number;
  name: string;
}

export interface ApiAppointment {
  id: number;
  customer_id: number | null;
  customer_name?: string;
  customer_phone?: string;
  customer?: { id: number; name: string; phone: string };
  examiner_id: number;
  examiner_name?: string;
  examiner?: { id: number; name: string };
  branch_id: number;
  date?: string;
  time?: string;
  starts_at?: string;
  ends_at?: string;
  duration_min: number;
  type: ApiApptType;
  status: ApiApptStatus;
  notes: string | null;
  created_at: string;
}

export interface AppointmentsDayResponse {
  message: string;
  data: {
    date: string;
    view: string;
    from: string;
    to: string;
    branch: { id: number; code: string; name: string };
    examiners: (ApiExaminer & { appointments: ApiAppointment[] })[];
    count: number;
  };
}

export interface SlotsResponse {
  message: string;
  data: {
    date: string;
    examiner_id: number;
    duration_min: number;
    schedule: unknown;
    slots: { starts_at: string; available: boolean }[] | string[];
  };
}

export interface CreateAppointmentPayload {
  customer_id: number;
  examiner_id: number;
  branch_id: number;
  starts_at: string;    // "2026-11-30 09:00"
  duration_min?: number;
  type?: ApiApptType;
  notes?: string;
}

export interface UpdateAppointmentPayload {
  status?: ApiApptStatus;
  date?: string;
  time?: string;
  duration_min?: number;
  notes?: string;
}

export interface AppointmentResponse {
  message: string;
  data: { appointment: ApiAppointment };
}

export interface ExaminersResponse {
  message: string;
  data: {
    examiners: ApiExaminer[];
  };
}

// ─── Service ──────────────────────────────────────────────────────────────────

export const appointmentsService = {
  day: (date: string, branchId: number) =>
    api.get<AppointmentsDayResponse>(
      `subscriber/appointments?date=${date}&view=day&branch_id=${branchId}`
    ),

  slots: (examinerId: number, date: string, type?: ApiApptType) => {
    const qs = `examiner_id=${examinerId}&date=${date}${type ? `&type=${type}` : ""}`;
    return api.get<SlotsResponse>(`subscriber/appointments/slots?${qs}`);
  },

  get: (id: number) =>
    api.get<AppointmentResponse>(`subscriber/appointments/${id}`),

  create: (payload: CreateAppointmentPayload) =>
    api.post<AppointmentResponse>("subscriber/appointments", payload),

  update: (id: number, payload: UpdateAppointmentPayload) =>
    api.patch<AppointmentResponse>(`subscriber/appointments/${id}`, payload),
};
