export function formatAmount(halalas: number | null | undefined): string {
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format((halalas ?? 0) / 100);
}

export function clampPct(v: number | null | undefined): number {
  return Math.min(100, Math.max(0, Number(v) || 0));
}

export function toRiyals(halalas: number | null | undefined): number {
  return Number(((halalas ?? 0) / 100).toFixed(2));
}
