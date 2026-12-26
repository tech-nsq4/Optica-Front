import { BUSINESS_TIMEZONE, timeZoneForApiValue } from "@/shared/utils/date";

export function formatAmount(n: number, currency = "SAR") {
  // Convert from halalas to riyals
  const amount = (n ?? 0) / 100;
  const num = amount.toLocaleString("en-US", { minimumFractionDigits: 2 });
  return `${num} ${currency}`;
}

// القيمة ممكن تكون لحظة UTC (issued_at / paid_at) أو تاريخ بس (invoice_date)،
// فبنختار المنطقة الزمنية على أساس شكل القيمة نفسها.
export function formatDate(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString("ar-SA", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: timeZoneForApiValue(iso),
  });
}

export function formatTime(iso: string) {
  const d = new Date(iso);
  return d.toLocaleTimeString("ar-SA", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: BUSINESS_TIMEZONE,
  });
}

export function formatDateTime(iso: string) {
  const d = new Date(iso);
  return `${d.toLocaleDateString("ar-SA", {
    day: "2-digit", month: "2-digit", year: "numeric",
    timeZone: timeZoneForApiValue(iso),
  })} · ${d.toLocaleTimeString("ar-SA", {
    hour: "2-digit", minute: "2-digit", hour12: false,
    timeZone: BUSINESS_TIMEZONE,
  })}`;
}
