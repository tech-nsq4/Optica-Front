import type {
  HealthCheck,
  HealthStatus,
  Incident,
  HealthAction,
} from "@/super-admin/services/health.service";

// ─── Check key → Arabic service name ──────────────────────────────────────────

export const CHECK_NAMES: Record<string, string> = {
  application: "التطبيق",
  database: "قاعدة البيانات MySQL",
  queue: "طابور المهام (Horizon)",
  zatca_production: "بوابة زاتكا · الإنتاج",
  zatca_simulation: "بوابة زاتكا · المحاكاة",
  sms: "الرسائل النصية",
  whatsapp: "واتساب للأعمال",
  payment: "بوابة الدفع",
  backup: "النسخ الاحتياطي",
};

export function checkName(c: HealthCheck) {
  return CHECK_NAMES[c.key] ?? c.label ?? c.key;
}

// ─── Status config ────────────────────────────────────────────────────────────

export const STATUS_CONFIG: Record<
  string,
  { label: string; color: string; dot: string; headerColor: string }
> = {
  ok: {
    label: "يعمل",
    color: "bg-emerald-50 text-emerald-600",
    dot: "bg-emerald-400",
    headerColor: "bg-emerald-500",
  },
  warn: {
    label: "تحذير",
    color: "bg-orange-50 text-orange-500",
    dot: "bg-orange-400",
    headerColor: "bg-orange-500",
  },
  error: {
    label: "خطأ",
    color: "bg-red-50 text-red-500",
    dot: "bg-red-400",
    headerColor: "bg-red-500",
  },
  down: {
    label: "متوقف",
    color: "bg-red-50 text-red-500",
    dot: "bg-red-400",
    headerColor: "bg-red-500",
  },
};

export function statusConfig(status: HealthStatus | string) {
  return STATUS_CONFIG[status] ?? STATUS_CONFIG.error;
}

// ─── Actions ──────────────────────────────────────────────────────────────────

export const ACTION_LABELS: Record<string, string> = {
  retry_failed: "إعادة الفاشلة",
  top_up: "شحن الرصيد",
  run_now: "نسخ الآن",
};

export function actionLabel(a: HealthAction) {
  return ACTION_LABELS[a] ?? a;
}

/** Action → the check key it runs against (run endpoint takes the check key). */
export function actionCheckKey(check: HealthCheck, _action: HealthAction) {
  return check.key;
}

// ─── Incidents ────────────────────────────────────────────────────────────────

export const SEVERITY_COLORS: Record<string, string> = {
  danger: "bg-red-500",
  warn: "bg-orange-500",
  info: "bg-sky-500",
};

export function incidentSeverityColor(inc: Incident) {
  return SEVERITY_COLORS[inc.severity] ?? "bg-orange-500";
}

const AR_MONTHS = [
  "يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو",
  "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر",
];

export function formatIncidentDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return `${d.getDate()} ${AR_MONTHS[d.getMonth()]}`;
}

export function timeAgo(iso: string | null | undefined): string {
  if (!iso) return "—";
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return "—";
  const min = Math.floor((Date.now() - then) / 60000);
  if (min < 1) return "قبل ثوانٍ";
  if (min < 60) return `قبل ${min} دقيقة`;
  const hrs = Math.floor(min / 60);
  if (hrs < 24) return `قبل ${hrs} ساعة`;
  const days = Math.floor(hrs / 24);
  if (days === 1) return "أمس";
  return `قبل ${days} يوم`;
}
