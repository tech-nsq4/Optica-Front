import { BUSINESS_TIMEZONE, timeZoneForApiValue, todayBusinessDateKey } from "@/shared/utils/date";

/**
 * Format amount from halalas to riyals
 * @param halalas Amount in halalas
 * @param _currency Currency code (unused, for compatibility)
 */
export function formatAmount(halalas: number, _currency?: unknown): string {
  void _currency; // Mark as intentionally unused
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(halalas / 100);
}

/**
 * Convert halalas to input format (riyals string)
 */
export function halalasToInput(halalas: number): string {
  return (halalas / 100).toFixed(2);
}

/**
 * Parse money string to halalas
 */
export function parseMoneyToHalalas(value: string): number {
  return Math.round(parseFloat(value || "0") * 100);
}

/**
 * Get today's date in Riyadh timezone (YYYY-MM-DD)
 */
export function todayRiyadh(): string {
  return todayBusinessDateKey();
}

/**
 * Format date (YYYY-MM-DD) to Arabic locale
 * @param dateStr Date string in YYYY-MM-DD format
 * @param _format Format style (unused, for compatibility)
 */
export function formatDate(dateStr: string | null, _format?: unknown): string {
  void _format; // Mark as intentionally unused
  if (!dateStr) return "—";
  const date = new Date(dateStr);
  return new Intl.DateTimeFormat("ar-SA", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: timeZoneForApiValue(dateStr),
  }).format(date);
}

/**
 * Format datetime to Arabic locale with time
 */
export function formatDateTime(dateStr: string | null): string {
  if (!dateStr) return "—";
  const date = new Date(dateStr);
  return new Intl.DateTimeFormat("ar-SA", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: BUSINESS_TIMEZONE,
  }).format(date);
}
