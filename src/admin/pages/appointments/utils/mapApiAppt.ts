import type { Appointment } from "../types";
import type { ApiAppointment } from "@/admin/services/appointments.service";
import { apiTypeToLocal } from "./appointmentTypeMapping";
import { splitWallClockDateTime } from "@/shared/utils/date";

function splitStartsAt(a: ApiAppointment): { date: string; time: string } {
  if (a.date && a.time) return { date: a.date, time: a.time.slice(0, 5) };

  // starts_at متخزن بتوقيت الجدار بتوقيت الرياض، فالتاريخ والوقت
  // في النص الراجع هما بالفعل اللي المستخدم كتبه — بناخدهم حرفيًا.
  return splitWallClockDateTime(a.starts_at);
}

export function mapApiAppt(a: ApiAppointment): Appointment {
  const { date, time } = splitStartsAt(a);

  const rawStatus = a.status as string;
  const status =
    rawStatus === "booked"      ? "confirmed"   :
    rawStatus === "in_progress" ? "in-progress" :
    rawStatus as Appointment["status"];

  return {
    id:       String(a.id),
    customer: a.customer?.name  ?? a.customer_name  ?? "—",
    phone:    a.customer?.phone ?? a.customer_phone ?? "",
    date,
    time,
    duration: a.duration_min,
    type:     apiTypeToLocal(a.type),
    doctorId: String(a.examiner_id),
    status,
    notes:    a.notes ?? undefined,
  };
}
