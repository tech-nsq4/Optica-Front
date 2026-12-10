import type { ComponentType } from "react";
import type { ReportParams } from "@/admin/services/reports.service";
import {
  TrendingUp,
  Receipt,
  Users,
  Package,
} from "lucide-react";

export type Tab = "sales" | "vat" | "staff" | "stock";

export const TABS: { key: Tab; label: string; icon: ComponentType<{ className?: string }> }[] = [
  { key: "sales", label: "المبيعات", icon: TrendingUp },
  { key: "vat", label: "ضريبة القيمة المضافة", icon: Receipt },
  { key: "staff", label: "أداء الموظفين", icon: Users },
  { key: "stock", label: "المخزون", icon: Package },
];

export const PRESETS: { key: ReportParams["preset"]; label: string }[] = [
  { key: "today", label: "اليوم" },
  { key: "yesterday", label: "أمس" },
  { key: "week", label: "هذا الأسبوع" },
  { key: "month", label: "هذا الشهر" },
  { key: "quarter", label: "هذا الربع" },
  { key: "year", label: "هذا العام" },
];

export type CsvCell = string | number | null | undefined;
export type CsvFile = { name: string; rows: CsvCell[][] };
export type ExportRegistrar = (build: (() => CsvFile) | null) => void;
