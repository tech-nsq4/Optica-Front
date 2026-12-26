export function money(n: number | null | undefined): string {
  return (n ?? 0).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function moneyFromHalalas(n: number | null | undefined): string {
  return money((n ?? 0) / 100);
}

/** تسمية مصدر الإطار كما في نقطة البيع */
export function frameSourceLabel(v: string | null | undefined): string {
  if (v === "store" || v === "shop") return "من المحل";
  if (v === "customer") return "إطار العميل";
  return v ?? "";
}

export function errorMessage(e: unknown): string {
  return e instanceof Error && e.message
    ? e.message
    : "حدث خطأ، حاول مرة أخرى";
}