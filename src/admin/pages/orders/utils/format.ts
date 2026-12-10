export function money(n: number | null | undefined): string {
  return (n ?? 0).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function moneyFromHalalas(n: number | null | undefined): string {
  return money((n ?? 0) / 100);
}

export function errorMessage(e: unknown): string {
  return e instanceof Error && e.message
    ? e.message
    : "حدث خطأ، حاول مرة أخرى";
}