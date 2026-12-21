import { useNavigate } from "react-router-dom";
import { CalendarX, CalendarClock } from "lucide-react";
import { appointmentStatusConfig } from "./adminDashboardData";
import { cn } from "@/shared/lib/utils";
import { Card, CardHeader, EmptyState, LinkButton, scrollbar } from "./shared";
import type { DashboardData } from "@/admin/services/dashboard.service";

function normalizeApptStatus(status: string): keyof typeof appointmentStatusConfig {
  if (status === "done" || status === "completed") return "done";
  if (status === "absent" || status === "no_show" || status === "noshow" || status === "cancelled") return "cancelled";
  if (status === "pending") return "pending";
  return "confirmed";
}

const APPOINTMENT_TYPE_LABELS: Record<string, string> = {
  exam: "فحص نظر",
  followup: "متابعة",
  pickup: "استلام نظارة",
  contact_lens: "تجربة عدسات",
  consultation: "استشارة",
};

export function TodayAppointments({ data }: { data: DashboardData }) {
  const navigate = useNavigate();
  const apts = data.appointments_today;

  return (
    <Card>
      <CardHeader
        title="مواعيد الفحص اليوم"
        icon={CalendarClock}
        count={apts.length}
        aside={<LinkButton onClick={() => navigate("/appointments")}>عرض الجدول</LinkButton>}
      />

      {apts.length === 0 ? (
        <EmptyState icon={CalendarX} text="لا توجد مواعيد اليوم" />
      ) : (
        <ul className={cn("max-h-[320px] flex-1 space-y-1", scrollbar)}>
          {apts.map((apt) => {
            const cfg = appointmentStatusConfig[normalizeApptStatus(apt.status)];
            return (
              <li
                key={apt.id}
                className="flex items-center gap-3 rounded-xl px-2 py-2.5 transition hover:bg-slate-50"
              >
                <span className="w-14 shrink-0 rounded-lg bg-slate-50 py-1.5 text-center text-xs font-bold tabular-nums text-slate-700 ring-1 ring-slate-100">
                  {apt.time}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-slate-800">{apt.customer_name}</p>
                  <p className="mt-0.5 truncate text-[11px] text-slate-400">
                    {APPOINTMENT_TYPE_LABELS[apt.type] ?? apt.type}
                    {apt.doctor_name ? ` · ${apt.doctor_name}` : ""}
                  </p>
                </div>
                <span className={cn("shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold", cfg.color)}>
                  {cfg.label}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}