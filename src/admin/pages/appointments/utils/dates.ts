import { businessDateKey, todayBusinessDateKey } from "@/shared/utils/date";

// تاريخ اليوم اللي المستخدم شايفه = تاريخ الرياض (مش تاريخ المتصفح ولا UTC)
export function todayLocalISO(): string {
  return todayBusinessDateKey();
}

// مفتاح تاريخ الرياض لأي قيمة تاريخ/لحظة (للمقارنات بين الأيام)
export function apptDateKey(value: string | Date): string {
  return businessDateKey(value) ?? "";
}

export function parseLocalISO(s: string): Date {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}
