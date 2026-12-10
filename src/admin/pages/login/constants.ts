import { ShoppingCart, Package, BarChart2, Stethoscope } from "lucide-react";

export const FONT = "'IBM Plex Sans Arabic', 'Tajawal', system-ui, sans-serif";

export const MAX_ATTEMPTS = 5;
export const LOCK_SECONDS = 30;
export const GENERIC_ERROR = "تعذّر تسجيل الدخول. راجع بياناتك وحاول مرة أخرى.";

export const FEATURES = [
  { icon: ShoppingCart, label: "نقطة بيع سريعة" },
  { icon: Stethoscope,  label: "فحوصات العيون" },
  { icon: Package,      label: "إدارة المخزون" },
  { icon: BarChart2,    label: "تقارير وإحصائيات" },
];

export const INPUT_BASE =
  "w-full h-11 rounded-xl border bg-slate-50/70 text-right text-[15px] text-slate-900 " +
  "placeholder:text-slate-400 outline-none transition " +
  "focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 " +
  "disabled:cursor-not-allowed disabled:opacity-60";

export const INPUT_OK = "border-slate-200 hover:border-slate-300";
export const INPUT_BAD = "border-red-400 hover:border-red-500 focus:border-red-500 focus:ring-red-100";

export const ICON_CLS =
  "pointer-events-none absolute right-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-indigo-600";
