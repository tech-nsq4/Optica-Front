// ─── المبالغ ──────────────────────────────────────────────────────────────────

export const AMOUNT_IN_HALALAS = true;

export const toSAR   = (n: number) => (AMOUNT_IN_HALALAS ? n / 100 : n);
export const fromSAR = (n: number) => (AMOUNT_IN_HALALAS ? Math.round(n * 100) : n);

export function formatSAR(n?: number | null, withUnit = true): string {
  if (n == null || Number.isNaN(Number(n))) return "—";
  const v = toSAR(Number(n));
  const s = v.toLocaleString("en-US", {
    minimumFractionDigits: Number.isInteger(v) ? 0 : 2,
    maximumFractionDigits: 2,
  });
  return withUnit ? `${s} ر.س` : s;
}

// ─── التواريخ ─────────────────────────────────────────────────────────────────

const LOCALE = "ar-SA-u-ca-gregory-nu-latn";

function parse(iso?: string | null) {
  if (!iso) return null;
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? null : d;
}

export function formatDate(iso?: string | null) {
  const d = parse(iso);
  return d ? d.toLocaleDateString(LOCALE, { year: "numeric", month: "long", day: "numeric" }) : "—";
}

export function formatMonthYear(iso?: string | null) {
  const d = parse(iso);
  return d ? d.toLocaleDateString(LOCALE, { year: "numeric", month: "long" }) : "—";
}

export function formatDateTime(iso?: string | null) {
  const d = parse(iso);
  return d
    ? d.toLocaleString(LOCALE, { year: "numeric", month: "long", day: "numeric", hour: "2-digit", minute: "2-digit" })
    : "—";
}

// ─── الجمع في العربي ──────────────────────────────────────────────────────────

type Forms = [one: string, two: string, few: string, many: string];

export function plural(n: number, [one, two, few, many]: Forms) {
  const v = Math.floor(Math.abs(n));
  if (v === 1) return one;
  if (v === 2) return two;
  if (v >= 3 && v <= 10) return `${v} ${few}`;
  return `${v} ${many}`;
}

const MIN: Forms  = ["دقيقة", "دقيقتين", "دقائق", "دقيقة"];
const HOUR: Forms = ["ساعة", "ساعتين", "ساعات", "ساعة"];
const DAY: Forms  = ["يوم", "يومين", "أيام", "يوم"];

export const daysLabel = (n: number) => plural(n, DAY);

export function timeAgo(iso?: string | null) {
  const d = parse(iso);
  if (!d) return "—";
  const mins = Math.floor((Date.now() - d.getTime()) / 60000);
  if (mins < 1)  return "الآن";
  if (mins < 60) return `قبل ${plural(mins, MIN)}`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24)  return `قبل ${plural(hrs, HOUR)}`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `قبل ${plural(days, DAY)}`;
  return formatDate(iso);
}

// ─── الحالات ──────────────────────────────────────────────────────────────────

export const STATUS_META: Record<string, { label: string; pill: string; dot: string }> = {
  active:    { label: "نشط",   pill: "bg-emerald-50 text-emerald-700 ring-emerald-100", dot: "bg-emerald-500" },
  trial:     { label: "تجربة", pill: "bg-sky-50 text-sky-700 ring-sky-100",             dot: "bg-sky-500" },
  overdue:   { label: "متأخر", pill: "bg-red-50 text-red-600 ring-red-100",             dot: "bg-red-500" },
  suspended: { label: "موقوف", pill: "bg-slate-100 text-slate-600 ring-slate-200",      dot: "bg-slate-400" },
  cancelled: { label: "ملغي",  pill: "bg-slate-100 text-slate-400 ring-slate-200",      dot: "bg-slate-300" },
};

export const SUSPEND_REASONS = [
  { value: "non_payment",      label: "عدم السداد" },
  { value: "contract_ended",   label: "انتهاء العقد" },
  { value: "client_request",   label: "طلب العميل" },
  { value: "policy_violation", label: "مخالفة السياسة" },
];

export const suspendReasonLabel = (v?: string | null) =>
  SUSPEND_REASONS.find(r => r.value === v)?.label ?? v ?? "";
