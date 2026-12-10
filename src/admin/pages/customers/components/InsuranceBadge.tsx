import { cn } from "@/shared/lib/utils";
import type { Customer } from "../customersData";

export function InsuranceBadge({ customer }: { customer: Customer }) {
  if (!customer.insurance) return <span className="text-xs text-slate-300">—</span>;

  const { company, tier, status } = customer.insurance;

  // شركة بدون اسم أو قيمة فارغة
  if (!company || company === "بدون") return <span className="text-xs text-slate-300">بدون</span>;

  const expired = status === "منتهية";

  return (
    <div className="flex flex-col gap-1 items-end">
      <span className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
        expired
          ? "bg-rose-50 text-rose-600 border border-rose-200"
          : "bg-indigo-50 text-indigo-700 border border-indigo-200"
      )}>
        {expired && <span className="h-1.5 w-1.5 rounded-full bg-rose-400 inline-block" />}
        {company}
      </span>
      {tier && (
        <span className="text-[10px] text-slate-400">{tier}{expired ? " · منتهية" : ""}</span>
      )}
    </div>
  );
}
