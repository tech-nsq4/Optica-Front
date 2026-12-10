import { useNavigate } from "react-router-dom";
import { CalendarX } from "lucide-react";
import { appointmentStatusConfig } from "./adminDashboardData";
import { cn } from "@/shared/lib/utils";
import { Card, CardHeader, EmptyState, focusRing, scrollbar } from "./shared";
import type { DashboardData } from "@/admin/services/dashboard.service";

function normalizeApptStatus(status: string): keyof typeof appointmentStatusConfig {
  if (status === "done" || status === "completed") return "done";
  if (status === "absent" || status === "no_show" || status === "noshow") return "cancelled";
  if (status === "pending") return "pending";
  return "confirmed";
}

// Appointment type mapping
const APPOINTMENT_TYPE_LABELS: Record<string, string> = {
  'exam': 'فحص نظر',
  'followup': 'متابعة',
  'pickup': 'استلام نظارة',
  'contact_lens': 'تجربة عدسات',
  'consultation': 'استشارة',
};

export function TodayAppointments({ data }: { data: DashboardData }) {
  const navigate = useNavigate();
  const apts = data.appointments_today;

  return (
    <Card className="overflow-hidden">
      <CardHeader
        title="مواعيد الفحص اليوم"
        aside={
          <button
            type="button"
            onClick={() => navigate("/admin/appointments")}
            className={cn(
              "cursor-pointer rounded text-xs font-medium text-indigo-600 transition hover:text-indigo-500",
              focusRing,
            )}
          >
            عرض الجدول
          </button>
        }
      />

      {apts.length === 0 ? (
        <EmptyState icon={CalendarX} text="لا توجد مواعيد اليوم" />
      ) : (
        <ul className={cn("flex-1 space-y-1", scrollbar)}>
          {apts.map((apt) => {
            const cfg = appointmentStatusConfig[normalizeApptStatus(apt.status)];
            return (
              <li
                key={apt.id}
                className="flex items-center gap-3 rounded-xl px-3 py-3 transition hover:bg-slate-50"
                dir="rtl"
              >
                <span
                  className={cn(
                    "shrink-0 rounded-full px-2 py-0.5 text-xs font-medium",
                    cfg.color,
                  )}
                >
                  {cfg.label}
                </span>
                <div className="min-w-0 flex-1 text-right">
                  <p className="truncate text-sm font-semibold text-slate-800">{apt.customer_name}</p>
                  <p className="truncate text-xs text-slate-500">
                    {APPOINTMENT_TYPE_LABELS[apt.type] || apt.type}
                    {apt.doctor_name ? ` · ${apt.doctor_name}` : ""}
                  </p>
                </div>
                <span className="w-14 shrink-0 text-sm font-semibold tabular-nums text-slate-700 text-left">
                  {apt.time}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
