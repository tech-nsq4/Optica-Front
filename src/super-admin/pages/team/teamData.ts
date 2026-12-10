import type { GrantValue, TeamMember, TeamRole } from "@/super-admin/services/team.service";

// ─── Role labels (Arabic) ─────────────────────────────────────────────────────

export const ROLE_LABELS: Record<string, string> = {
  platform_owner: "مالك المنصة",
  support: "دعم فني",
  finance: "محاسب المنصة",
  developer_readonly: "مطور (قراءة)",
};

export function roleLabel(roleKey: string, fallback?: string) {
  return ROLE_LABELS[roleKey] ?? fallback ?? roleKey;
}

export function roleLabelFromMember(m: TeamMember) {
  return roleLabel(m.role, m.role_label);
}

export function roleLabelFromRole(r: TeamRole) {
  return roleLabel(r.key, r.label);
}

// ─── Status ───────────────────────────────────────────────────────────────────

export const STATUS_LABELS: Record<string, string> = {
  active: "نشط",
  invited: "مدعو",
  suspended: "موقوف",
};

export const STATUS_COLORS: Record<string, string> = {
  active: "bg-emerald-50 text-emerald-600",
  invited: "bg-sky-50 text-sky-600",
  suspended: "bg-red-50 text-red-500",
};

export function statusLabel(m: TeamMember) {
  return STATUS_LABELS[m.status] ?? m.status;
}

export function statusColor(m: TeamMember) {
  return STATUS_COLORS[m.status] ?? "bg-slate-100 text-slate-500";
}

// ─── 2FA ──────────────────────────────────────────────────────────────────────

export function twoFaInfo(m: TeamMember) {
  if (m.two_factor_enabled) return { label: "مفعّل", color: "bg-emerald-50 text-emerald-600" };
  if (m.two_factor_required) return { label: "مطلوب", color: "bg-orange-50 text-orange-500" };
  return { label: "غير مفعّل", color: "bg-slate-100 text-slate-400" };
}

// ─── Permission labels (Arabic) ───────────────────────────────────────────────

export const PERMISSION_LABELS: Record<string, string> = {
  "subscribers.view": "عرض المحلات",
  "subscribers.manage": "إنشاء وتحديث المحلات",
  "subscribers.impersonate_read": "الدخول لحساب محل (قراءة)",
  "subscribers.impersonate_full": "الدخول لحساب محل (كامل)",
  "subscribers.manage_status": "إيقاف وإعادة تفعيل محل",
  "billing.manage": "الاشتراكات والفواتير والكوبونات",
  "plans.manage": "الباقات والأسعار",
  "support.view": "عرض تذاكر الدعم",
  "support.manage": "إدارة تذاكر الدعم",
  "settings.manage": "إعدادات المنصة والمزوّدين",
  "health.view": "حالة الأنظمة",
  "team.manage": "إدارة فريق المنصة",
  "dashboard.view": "عرض لوحة التحكم",
};

export function permissionLabel(key: string, fallback: string) {
  return PERMISSION_LABELS[key] ?? fallback ?? key;
}

// ─── Grant values ─────────────────────────────────────────────────────────────

export const GRANT_LABELS: Record<string, string> = {
  owner_approval: "بموافقة المالك",
  read: "قراءة",
};

export function grantDisplay(v: GrantValue): boolean | string {
  if (v === "allow") return true;
  if (v === "deny") return false;
  return GRANT_LABELS[v] ?? v;
}

// ─── Time ─────────────────────────────────────────────────────────────────────

export function timeAgo(iso: string | null): string {
  if (!iso) return "—";
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return "—";
  const min = Math.floor((Date.now() - then) / 60000);
  if (min < 1) return "الآن";
  if (min < 60) return `قبل ${min} دقيقة`;
  const hrs = Math.floor(min / 60);
  if (hrs < 24) return `قبل ${hrs} ساعة`;
  const days = Math.floor(hrs / 24);
  if (days === 1) return "أمس";
  return `قبل ${days} يوم`;
}
