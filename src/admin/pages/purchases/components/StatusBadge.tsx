import { cn } from "@/shared/lib/utils";
import type { PurchaseStatus } from "@/admin/services/purchases.service";

interface StatusStyle {
  label: string;
  text: string;
  bg: string;
  dot: string;
}

// الـ classes مكتوبة كاملة (Tailwind لا يولّد classes مبنية بـ replace)
const STATUS_CONFIG: Record<PurchaseStatus, StatusStyle> = {
  draft: { label: "مسودة", text: "text-slate-600", bg: "bg-slate-100", dot: "bg-slate-500" },
  unpaid: { label: "غير مدفوعة", text: "text-rose-600", bg: "bg-rose-50", dot: "bg-rose-500" },
  partial: { label: "دفع جزئي", text: "text-amber-600", bg: "bg-amber-50", dot: "bg-amber-500" },
  paid: { label: "مدفوعة", text: "text-emerald-600", bg: "bg-emerald-50", dot: "bg-emerald-500" },
  posted: { label: "مرحّلة", text: "text-indigo-600", bg: "bg-indigo-50", dot: "bg-indigo-500" },
  void: { label: "ملغية", text: "text-slate-400", bg: "bg-slate-50", dot: "bg-slate-300" },
};

export function StatusBadge({ status }: { status: PurchaseStatus }) {
  // حالة غير معروفة من الباك اند لا يجب أن تكسر الصفحة
  const config: StatusStyle = STATUS_CONFIG[status] ?? {
    label: String(status),
    text: "text-slate-600",
    bg: "bg-slate-100",
    dot: "bg-slate-500",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold",
        config.bg,
        config.text
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", config.dot)} />
      {config.label}
    </span>
  );
}
