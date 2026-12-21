export function formatAmount(n: number, currency = "SAR") {
  // Convert from halalas to riyals
  const amount = (n ?? 0) / 100;
  const num = amount.toLocaleString("en-US", { minimumFractionDigits: 2 });
  return `${num} ${currency}`;
}

export function formatDate(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString("ar-SA", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

export function formatTime(iso: string) {
  const d = new Date(iso);
  return d.toLocaleTimeString("ar-SA", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

export function formatDateTime(iso: string) {
  const d = new Date(iso);
  return `${d.toLocaleDateString("ar-SA", { day: "2-digit", month: "2-digit", year: "numeric" })} · ${d.toLocaleTimeString("ar-SA", { hour: "2-digit", minute: "2-digit", hour12: false })}`;
}
