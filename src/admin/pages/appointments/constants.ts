import {
  Eye, RefreshCw, Contact2, Package, FileText,
  type LucideIcon,
} from "lucide-react";
import type { ApptStatus, ApptType } from "./types";

export const SHADOW = "rgba(53, 55, 81, 0.06) 0px 6px 24px 0px";

// ─── Status config ────────────────────────────────────────────────────────────

export const STATUS_CONFIG: Record<
  ApptStatus,
  { label: string; color: string; dot: string; ring: string }
> = {
  confirmed: {
    label: "محجوز",
    color: "bg-indigo-50 text-indigo-600",
    dot:   "bg-indigo-400",
    ring:  "ring-indigo-200",
  },
  "in-progress": {
    label: "جاري الفحص",
    color: "bg-amber-50 text-amber-600",
    dot:   "bg-amber-400",
    ring:  "ring-amber-200",
  },
  done: {
    label: "مكتمل",
    color: "bg-emerald-50 text-emerald-600",
    dot:   "bg-emerald-400",
    ring:  "ring-emerald-200",
  },
  absent: {
    label: "لم يحضر",
    color: "bg-slate-100 text-slate-400",
    dot:   "bg-slate-300",
    ring:  "ring-slate-200",
  },
  cancelled: {
    label: "ملغي",
    color: "bg-red-50 text-red-400",
    dot:   "bg-red-300",
    ring:  "ring-red-200",
  },
};

// ─── Type config ──────────────────────────────────────────────────────────────

export interface ApptTypeConfig {
  label: string;
  Icon: LucideIcon;
  iconColor: string;
  iconBg: string;
}

export const TYPE_CONFIG: Record<ApptType, ApptTypeConfig> = {
  "eye-exam":  { label: "فحص نظر شامل",      Icon: Eye,       iconColor: "text-indigo-600", iconBg: "bg-indigo-100" },
  "follow-up": { label: "متابعة",             Icon: RefreshCw, iconColor: "text-amber-600",  iconBg: "bg-amber-100"  },
  contact:     { label: "تجربة عدسات لاصقة", Icon: Contact2,  iconColor: "text-teal-600",   iconBg: "bg-teal-100"   },
  delivery:    { label: "استلام نظارة",        Icon: Package,   iconColor: "text-violet-600", iconBg: "bg-violet-100" },
  other:       { label: "أخرى",               Icon: FileText,  iconColor: "text-slate-500",  iconBg: "bg-slate-100"  },
};

// ─── Time slots (08:00 – 18:30, كل 30 دقيقة) ─────────────────────────────────

export const TIME_SLOTS: string[] = Array.from({ length: 22 }, (_, i) => {
  const h = Math.floor(i / 2) + 8;
  const m = i % 2 === 0 ? "00" : "30";
  return `${String(h).padStart(2, "0")}:${m}`;
});
