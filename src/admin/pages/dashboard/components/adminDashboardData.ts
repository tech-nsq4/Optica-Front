const SHADOW = "rgba(53, 55, 81, 0.06) 0px 6px 24px 0px";
export { SHADOW as DASHBOARD_SHADOW };

// ─── Orders ───────────────────────────────────────────────────────────────────

export type OrderStatus =
  | "ready"
  | "in_progress"
  | "pending"
  | "delivered"
  | "late";

export const orderStatusConfig: Record<
  OrderStatus,
  { label: string; color: string; dot: string; badge: string }
> = {
  late: {
    label: "متأخر",
    color: "text-red-500",
    dot: "bg-red-400",
    badge: "bg-red-50 text-red-500",
  },
  ready: {
    label: "جاهز",
    color: "text-indigo-600",
    dot: "bg-indigo-400",
    badge: "bg-indigo-50 text-indigo-600",
  },
  in_progress: {
    label: "قيد التنفيذ",
    color: "text-amber-600",
    dot: "bg-amber-400",
    badge: "bg-amber-50 text-amber-600",
  },
  pending: {
    label: "معلق",
    color: "text-slate-400",
    dot: "bg-slate-300",
    badge: "bg-slate-100 text-slate-500",
  },
  delivered: {
    label: "تم التسليم",
    color: "text-emerald-600",
    dot: "bg-emerald-400",
    badge: "bg-emerald-50 text-emerald-600",
  },
};

// ─── Appointments ─────────────────────────────────────────────────────────────

export type AppointmentStatus = "confirmed" | "pending" | "done" | "cancelled";

export const appointmentStatusConfig: Record<
  AppointmentStatus,
  { label: string; color: string; dot: string }
> = {
  confirmed: {
    label: "مؤكد",
    color: "bg-indigo-50 text-indigo-600",
    dot: "bg-indigo-400",
  },
  pending: {
    label: "معلق",
    color: "bg-amber-50 text-amber-600",
    dot: "bg-amber-400",
  },
  done: {
    label: "مكتمل",
    color: "bg-emerald-50 text-emerald-600",
    dot: "bg-emerald-400",
  },
  cancelled: {
    label: "ملغي",
    color: "bg-red-50 text-red-500",
    dot: "bg-red-400",
  },
};
