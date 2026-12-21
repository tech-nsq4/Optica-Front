const INVISIBLE_CHARS = /[\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/g;

/** Removes zero-width and bidi direction marks, then trims the text. */
export function cleanText(value?: string | null): string {
  return (value ?? "").replace(INVISIBLE_CHARS, "").trim();
}
