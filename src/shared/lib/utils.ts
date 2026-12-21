import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Merges Tailwind CSS class names intelligently, resolving conflicts.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Format a number as currency
 */
export function formatCurrency(
  amount: number,
  currency = "USD",
  locale = "en-US"
): string {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
  }).format(amount);
}

/**
 * Truncate a string to a given length
 */
export function truncate(str: string, length: number): string {
  if (str.length <= length) return str;
  return str.slice(0, length) + "...";
}

/**
 * Capitalize the first letter of a string
 */
export function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/**
 * Sleep for a given number of milliseconds (useful for testing loading states)
 */
export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Normalizes a Saudi phone number to E.164 international format: +9665XXXXXXXX
 *
 * Saudi mobile numbers are 9 local digits (5XXXXXXXX).
 *
 * Accepts:
 *   5XXXXXXXX     (9 digits, local without leading 0)
 *   05XXXXXXXX    (10 chars, local with leading 0)
 *   9665XXXXXXXX  (12 digits, country code without +)
 *   +9665XXXXXXXX (12 digits + plus sign = 13 chars, E.164)
 *
 * Returns null if the input is not a recognizable Saudi mobile number.
 */
export function normalizePhone(raw: string): string | null {
  const digits = raw.replace(/\D/g, ""); // strip everything except digits

  let local: string; // the 9-digit part starting with 5

  if (digits.startsWith("966") && digits.length === 12) {
    local = digits.slice(3); // 9665XXXXXXXX -> 5XXXXXXXX
  } else if (digits.startsWith("05") && digits.length === 10) {
    local = digits.slice(1); // 05XXXXXXXX -> 5XXXXXXXX
  } else if (digits.startsWith("5") && digits.length === 9) {
    local = digits; // 5XXXXXXXX
  } else {
    return null; // unrecognized format
  }

  // Saudi mobile numbers must start with 5 and be exactly 9 digits
  if (!/^5[0-9]{8}$/.test(local)) return null;

  return `+966${local}`;
}

/**
 * Returns true if raw is a valid Saudi mobile number (any supported format).
 */
export function isValidSaudiPhone(raw: string): boolean {
  return normalizePhone(raw) !== null;
}
