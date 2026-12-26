export const SHADOW = "0 1px 3px 0 rgb(0 0 0 / .06), 0 1px 2px -1px rgb(0 0 0 / .04)";

/** هللة → ر.س مع null safety */
export function fmt(halalas: number | null | undefined): string {
  if (halalas == null) return "—";
  return (halalas / 100).toLocaleString("ar-SA", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

/** رقم صحيح مع null safety */
export function fmtN(n: number | null | undefined): string {
  if (n == null) return "—";
  return n.toLocaleString("ar-SA");
}

/** نسبة مئوية مع null safety */
export function fmtPct(n: number | null | undefined): string {
  if (n == null) return "—";
  return `${n}%`;
}
