export const BUSINESS_TIMEZONE = "Asia/Riyadh";

const DATE_ONLY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

const riyadhDateKeyFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: BUSINESS_TIMEZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/** اليوم الحالي بتوقيت الرياض بصيغة YYYY-MM-DD. */
export function todayBusinessDateKey(): string {
  return riyadhDateKeyFormatter.format(new Date());
}

function toRiyadhDateKey(value: string | Date): string | null {
  try {
    const date = value instanceof Date ? value : new Date(value);
    if (Number.isNaN(date.getTime())) return null;
    return riyadhDateKeyFormatter.format(date);
  } catch {
    return null;
  }
}

/**
 * مفتاح تاريخ القيمة بصيغة YYYY-MM-DD:
 * - قيمة تاريخ بس بترجع نفسها.
 * - لحظة UTC بترجع تاريخها بتوقيت الرياض.
 */
export function businessDateKey(value: string | Date | null | undefined): string | null {
  if (value == null || value === "") return null;
  if (typeof value === "string" && DATE_ONLY_PATTERN.test(value)) return value;
  return toRiyadhDateKey(value);
}

/**
 * المنطقة الزمنية اللي لازم تتنسّق بيها قيمة جاية من الـ API:
 * - تاريخ بس → UTC (تنسيق حرفي بدون إزاحة).
 * - لحظة UTC → الرياض.
 */
export function timeZoneForApiValue(value: string | Date | null | undefined): string {
  if (typeof value === "string" && DATE_ONLY_PATTERN.test(value)) return "UTC";
  return BUSINESS_TIMEZONE;
}

/** فرق الأيام بين تاريخ القيمة واليوم الحالي، كله بتاريخ الرياض. */
export function businessDaysFromToday(
  value: string | Date | null | undefined
): number | null {
  const key = businessDateKey(value);
  if (!key) return null;
  const target = Date.parse(`${key}T00:00:00Z`);
  const today = Date.parse(`${todayBusinessDateKey()}T00:00:00Z`);
  return Math.round((target - today) / 86_400_000);
}

/** هل التاريخ (أو اللحظة) لسه من اليوم الحالي بتاريخ الرياض فما بعده؟ */
export function isOnOrAfterToday(value: string | Date | null | undefined): boolean {
  const key = businessDateKey(value);
  return !!key && key >= todayBusinessDateKey();
}

/**
 * تاريخ ووقت القيمة المتخزنة بتوقيت الجدار (مواعيد `starts_at`):
 * النص الراجع من السيرفر فيه وقت الرياض حرفيًا، فبنأخذه زي ما هو.
 */
export function splitWallClockDateTime(value: string | null | undefined): {
  date: string;
  time: string;
} {
  const raw = value ?? "";
  if (raw.includes("T")) {
    return { date: raw.slice(0, 10), time: raw.slice(11, 16) };
  }
  const [date, time = ""] = raw.split(" ");
  return { date: date ?? "", time: time.slice(0, 5) };
}

/**
 * حساب عدد الأيام المتبقية بين تاريخين بتاريخ الرياض.
 * @param endDate تاريخ الانتهاء (ISO string أو Date object)
 * @param startDate تاريخ البداية (افتراضياً اليوم بتوقيت الرياض)
 * @returns عدد الأيام المتبقية (موجب = مستقبل، سالب = ماضي)
 */
export function calculateDaysRemaining(
  endDate: string | Date,
  startDate: string | Date = new Date()
): number {
  const endKey = businessDateKey(endDate);
  const startKey = businessDateKey(startDate);
  if (!endKey || !startKey) {
    console.error("Error calculating days remaining: invalid date");
    return 0;
  }
  const diffTime =
    Date.parse(`${endKey}T00:00:00Z`) - Date.parse(`${startKey}T00:00:00Z`);
  return Math.round(diffTime / 86_400_000);
}

/**
 * تنسيق عدد الأيام لعرضه بشكل مناسب
 * @param days عدد الأيام
 * @param lang اللغة (ar أو en)
 * @returns نص منسق
 */
export function formatDaysRemaining(days: number, lang: 'ar' | 'en' = 'en'): string {
  if (lang === 'ar') {
    if (days === 0) return 'اليوم';
    if (days === 1) return 'غداً';
    if (days === -1) return 'أمس';
    if (days > 0) return `${days} ${days === 1 ? 'يوم' : days === 2 ? 'يومين' : 'أيام'}`;
    return `منذ ${Math.abs(days)} ${Math.abs(days) === 1 ? 'يوم' : Math.abs(days) === 2 ? 'يومين' : 'أيام'}`;
  }

  // English
  if (days === 0) return 'today';
  if (days === 1) return '1 day';
  if (days === -1) return 'yesterday';
  if (days > 0) return `${days} ${days === 1 ? 'day' : 'days'}`;
  return `${Math.abs(days)} ${Math.abs(days) === 1 ? 'day' : 'days'} ago`;
}

/**
 * التحقق من انتهاء صلاحية تاريخ معين (بمقارنة تواريخ الرياض)
 * @param endDate تاريخ الانتهاء
 * @returns true إذا انتهى التاريخ
 */
export function isExpired(endDate: string | Date): boolean {
  return calculateDaysRemaining(endDate) < 0;
}

/**
 * التحقق من قرب انتهاء تاريخ معين (بمقارنة تواريخ الرياض)
 * @param endDate تاريخ الانتهاء
 * @param threshold عدد الأيام للتحذير (افتراضياً 7)
 * @returns true إذا كان التاريخ قريب من الانتهاء
 */
export function isExpiringSoon(endDate: string | Date, threshold: number = 7): boolean {
  const days = calculateDaysRemaining(endDate);
  return days >= 0 && days <= threshold;
}
