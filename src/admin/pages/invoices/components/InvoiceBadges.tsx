import { cn } from "@/shared/lib/utils";
import type { PaymentStatus, ZatcaStatus } from "@/admin/services/invoices.service";

export function PaymentBadge({ status }: { status: PaymentStatus }) {
  const map: Record<PaymentStatus, { label: string; cls: string }> = {
    paid: {
      label: "مدفوعة",
      cls: "bg-emerald-50 text-emerald-700 border-emerald-200",
    },
    partial: {
      label: "جزئي",
      cls: "bg-amber-50  text-amber-600  border-amber-200",
    },
    unpaid: {
      label: "غير مدفوع",
      cls: "bg-slate-50  text-slate-500  border-slate-200",
    },
    refunded: {
      label: "مُسترد",
      cls: "bg-blue-50   text-blue-600   border-blue-200",
    },
  };
  const cfg = map[status] ?? map.unpaid;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold",
        cfg.cls
      )}
    >
      <span
        className={cn(
          "h-1.5 w-1.5 rounded-full",
          status === "paid"
            ? "bg-emerald-500"
            : status === "partial"
              ? "bg-amber-400"
              : status === "refunded"
                ? "bg-blue-500"
                : "bg-slate-400"
        )}
      />
      {cfg.label}
    </span>
  );
}

export function ZatcaBadge({ status }: { status: ZatcaStatus }) {
  const map: Record<ZatcaStatus, { label: string; cls: string }> = {
    pending: { label: "معلّق", cls: "bg-amber-50  text-amber-600  border-amber-200" },
    reported: { label: "مُبلَّغ", cls: "bg-blue-50   text-blue-600   border-blue-200" },
    cleared: {
      label: "معتمد",
      cls: "bg-emerald-50 text-emerald-700 border-emerald-200",
    },
    rejected: { label: "مرفوض", cls: "bg-rose-50   text-rose-600   border-rose-200" },
  };
  const cfg = map[status] ?? map.pending;
  return (
    <span
      className={cn(
        "inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold",
        cfg.cls
      )}
    >
      {cfg.label}
    </span>
  );
}

export function TypeBadge({ type, subtype }: { type: string; subtype: string }) {
  if (type === "return") {
    return (
      <span className="inline-flex rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-[11px] font-semibold text-rose-600">
        إشعار دائن
      </span>
    );
  }
  return (
    <span
      className={cn(
        "inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold",
        subtype === "standard"
          ? "border-indigo-200 bg-indigo-50 text-indigo-600"
          : "border-slate-200 bg-slate-50 text-slate-600"
      )}
    >
      {subtype === "standard" ? "ضريبية" : "مبسطة"}
    </span>
  );
}
