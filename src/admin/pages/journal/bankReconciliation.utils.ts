import type { BankReconciliationListItem } from "@/admin/services/journal.service";
import { todayBusinessDateKey } from "@/shared/utils/date";

export const bankCode = "1120204";
export const money = (halalas: number | null | undefined) =>
  `${(Number(halalas || 0) / 100).toLocaleString("ar-SA", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ر.س`;
export const sarToHalalas = (value: string) => Math.round(Number(value || 0) * 100);
export const currentMonth = () => todayBusinessDateKey().slice(0, 7);
export const monthAfter = (month: string) => {
  const [year, value] = month.split("-").map(Number);
  const date = new Date(Date.UTC(year, value, 1));
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;
};
export const latestForAccount = (
  items: BankReconciliationListItem[],
  accountId: number,
) =>
  items
    .filter((item) => item.account.id === accountId)
    .sort((a, b) => b.month.localeCompare(a.month))[0];

export function parseCsv(text: string): { sum: number | null; count: number } {
  const rows: string[][] = [];
  let row: string[] = [],
    cell = "",
    quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === '"' && quoted && text[i + 1] === '"') {
      cell += '"';
      i++;
    } else if (ch === '"') quoted = !quoted;
    else if (ch === "," && !quoted) {
      row.push(cell.trim());
      cell = "";
    } else if ((ch === "\n" || ch === "\r") && !quoted) {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(cell.trim());
      if (row.some(Boolean)) rows.push(row);
      row = [];
      cell = "";
    } else cell += ch;
  }
  row.push(cell.trim());
  if (row.some(Boolean)) rows.push(row);
  if (rows.length < 2) return { sum: null, count: 0 };
  const normalize = (value: string) =>
    value
      .replace(/^\uFEFF/, "")
      .trim()
      .toLowerCase();
  const headers = rows[0].map(normalize);
  const oneAmount = headers.findIndex((h) => ["المبلغ", "amount"].includes(h));
  const deposit = headers.findIndex((h) =>
    ["إيداع", "ايداع", "دائن", "deposit", "credit"].includes(h),
  );
  const withdrawal = headers.findIndex((h) =>
    ["سحب", "مدين", "withdrawal", "debit"].includes(h),
  );
  if (oneAmount < 0 && deposit < 0 && withdrawal < 0)
    return { sum: null, count: 0 };
  const parseAmount = (raw: string) => {
    const cleaned = raw
      .replace(/[٬,\s]/g, "")
      .replace(/[٠-٩]/g, (digit) => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit)));
    if (!cleaned) return 0;
    const parenthesized = cleaned.startsWith("(") && cleaned.endsWith(")");
    const n = Number(cleaned.replace(/[()]/g, ""));
    return Number.isFinite(n)
      ? Math.round(n * 100) * (parenthesized ? -1 : 1)
      : NaN;
  };
  let sum = 0,
    count = 0;
  for (const values of rows.slice(1)) {
    const raw = oneAmount >= 0 ? (values[oneAmount] ?? "") : "";
    const value =
      oneAmount >= 0
        ? parseAmount(raw)
        : parseAmount(values[deposit] ?? "") -
          parseAmount(values[withdrawal] ?? "");
    if (!Number.isFinite(value)) return { sum: null, count };
    if (value) {
      sum += value;
      count++;
    }
  }
  return { sum, count };
}

