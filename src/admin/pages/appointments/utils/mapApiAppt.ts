import type { Appointment } from "../types";
import type { ApiAppointment } from "@/admin/services/appointments.service";
import { apiTypeToLocal } from "./appointmentTypeMapping";
import { todayLocalISO } from "./dates";

function splitStartsAt(a: ApiAppointment): { date: string; time: string } {
  if (a.date && a.time) return { date: a.date, time: a.time.slice(0, 5) };

  const startsAt = a.starts_at ?? "";
  if (startsAt.includes("T")) {
    const d  = new Date(startsAt);
    const hr = String(d.getHours()).padStart(2, "0");
    const mn = String(d.getMinutes()).padStart(2, "0");
    return { date: todayLocalISO(d), time: `${hr}:${mn}` };
  }

  return {
    date: startsAt.split(" ")[0] ?? "",
    time: startsAt.split(" ")[1]?.slice(0, 5) ?? "",
  };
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
