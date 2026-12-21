export const SHADOW = "rgba(53, 55, 81, 0.06) 0px 6px 24px 0px";

export type InvoiceType = "b2c" | "b2b";
export type Distribution = "customer" | "insurance_full" | "shared";
export type PayKey = "cash" | "mada" | "transfer" | "tamara" | "tabby";

export const PAY_METHODS: { key: PayKey; label: string }[] = [
  { key: "cash", label: "نقدي" },
  { key: "mada", label: "مدى" },
  { key: "transfer", label: "تحويل" },
  { key: "tamara", label: "تمارا" },
  { key: "tabby", label: "تابي" },
];

export const LENS_TYPES = [
  "أحادية الرؤية",
  "ثنائية البؤرة",
  "تقدمية (بروغريسيف)",
  "مكتبية / قراءة"
];

export const COATINGS = [
  "مضاد للانعكاس",
  "حماية من الضوء الأزرق",
  "فوتوكروميك (تتغمق بالشمس)",
  "مقاوم للخدش",
  "مستقطب"
];

export const TAX_OPTIONS = [
  { key: "standard_rated", label: "خاضع للضريبة (15%)", rate: 0.15 },
  { key: "zero_rated", label: "نسبة صفرية (0%)", rate: 0 },
  { key: "exempt", label: "معفى (0%)", rate: 0 },
];

export const inputCls =
  "w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700 outline-none transition focus:border-indigo-400 text-right";

export const labelCls = "mb-1 block text-right text-[11px] text-slate-500";
