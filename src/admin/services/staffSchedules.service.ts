import { api } from "@/shared/services/api";

// ─── Types ────────────────────────────────────────────────────────────────────

// 0 = Sunday, 1 = Monday, ..., 6 = Saturday
export type DayOfWeekNum = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export interface StaffSchedule {
  id: number;
  examiner_id: number;
  branch_id: number;
  day_of_week: DayOfWeekNum;
  starts_at: string;  // "09:00"
  ends_at: string;    // "17:00"
}

export interface ListSchedulesResponse {
  message: string;
  data: { schedules: StaffSchedule[] };
}

export interface ScheduleResponse {
  message: string;
  data: { schedule: StaffSchedule };
}

export interface CreateSchedulePayload {
  examiner_id: number;
  branch_id: number;
  day_of_week: DayOfWeekNum;
  starts_at: string;
  ends_at: string;
}

export interface UpdateSchedulePayload {
  day_of_week?: DayOfWeekNum;
  starts_at?: string;
  ends_at?: string;
}

// ─── Service ──────────────────────────────────────────────────────────────────

export const staffSchedulesService = {
  list: (branchId: number) =>
    api.get<ListSchedulesResponse>(
      `subscriber/staff-schedules?branch_id=${branchId}`
    ),

  create: (payload: CreateSchedulePayload) =>
    api.post<ScheduleResponse>("subscriber/staff-schedules", payload),

  update: (scheduleId: number, payload: UpdateSchedulePayload) =>
    api.put<ScheduleResponse>(
      `subscriber/staff-schedules/${scheduleId}`,
      payload
    ),

  delete: (scheduleId: number) =>
    api.delete<{ message: string }>(
      `subscriber/staff-schedules/${scheduleId}`
    ),
};
