import type { SupportTicket } from "@/super-admin/services/support.service";

// ─── Status / Priority labels & colors ────────────────────────────────────────

export const STATUS_LABELS: Record<string, string> = {
  open: "مفتوحة",
  waiting_shop: "بانتظار المحل",
  closed: "مغلقة",
};

export const STATUS_COLORS: Record<string, string> = {
  open: "bg-orange-50 text-orange-500",
  waiting_shop: "bg-amber-50 text-amber-500",
  closed: "bg-slate-100 text-slate-500",
};

export const PRIORITY_LABELS: Record<string, string> = {
  urgent: "عاجلة",
  high: "مرتفعة",
  normal: "عادية",
  low: "منخفضة",
};

export const PRIORITY_COLORS: Record<string, string> = {
  urgent: "bg-red-50 text-red-500",
  high: "bg-orange-50 text-orange-500",
  normal: "bg-slate-100 text-slate-500",
  low: "bg-indigo-50 text-indigo-500",
};

export function statusLabel(t: SupportTicket) {
  return STATUS_LABELS[t.status] ?? t.status;
}

export function statusColor(t: SupportTicket) {
  return STATUS_COLORS[t.status] ?? "bg-slate-100 text-slate-500";
}

export function priorityLabel(t: SupportTicket) {
  return PRIORITY_LABELS[t.priority] ?? t.priority;
}

export function priorityColor(t: SupportTicket) {
  return PRIORITY_COLORS[t.priority] ?? "bg-slate-100 text-slate-500";
}

// ─── Time helpers ─────────────────────────────────────────────────────────────

export function timeAgo(iso: string | null | undefined): string {
  if (!iso) return "—";
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return "—";
  const diff = Date.now() - then;
  const min = Math.floor(diff / 60000);
  if (min < 1) return "الآن";
  if (min < 60) return `${min} د`;
  const hrs = Math.floor(min / 60);
  if (hrs < 24) return `${hrs} س`;
  const days = Math.floor(hrs / 24);
  if (days === 1) return "أمس";
  if (days < 7) return `${days} يوم`;
  return new Date(iso).toLocaleDateString("ar-SA", { day: "numeric", month: "short" });
}

export function formatTime(iso: string | null | undefined): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleTimeString("ar-SA", { hour: "2-digit", minute: "2-digit" });
}
