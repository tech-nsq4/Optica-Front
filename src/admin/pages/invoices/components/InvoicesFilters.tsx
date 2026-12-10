import { Search, X, ChevronDown } from "lucide-react";
import type { PaymentStatus, ZatcaStatus } from "@/admin/services/invoices.service";

export function InvoicesFilters({
  search,
  payFilter,
  zatcaFilter,
  onSearchChange,
  onPayFilterChange,
  onZatcaFilterChange,
}: {
  search: string;
  payFilter: PaymentStatus | "";
  zatcaFilter: ZatcaStatus | "";
  onSearchChange: (v: string) => void;
  onPayFilterChange: (v: PaymentStatus | "") => void;
  onZatcaFilterChange: (v: ZatcaStatus | "") => void;
}) {
  return (
    <>
      {/* Search */}
      <div className="flex flex-1 min-w-52 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 focus-within:border-indigo-300 focus-within:bg-white transition">
        <Search className="h-4 w-4 text-slate-400 shrink-0" />
        <input
          type="text"
          value={search}
          onChange={e => onSearchChange(e.target.value)}
          placeholder="رقم المستند أو العميل"
          className="flex-1 bg-transparent text-sm text-slate-700 placeholder:text-slate-400 outline-none text-right"
        />
        {search && (
          <button
            onClick={() => onSearchChange("")}
            className="text-slate-400 hover:text-slate-600 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Payment status filter */}
      <div className="relative">
        <select
          value={payFilter}
          onChange={e => onPayFilterChange(e.target.value as PaymentStatus | "")}
          className="appearance-none rounded-xl border border-slate-200 bg-slate-50 py-2 pl-7 pr-4 text-sm font-medium text-slate-600 outline-none cursor-pointer hover:bg-white transition"
        >
          <option value="">كل حالات الدفع</option>
          <option value="paid">مدفوعة</option>
          <option value="partial">جزئي</option>
          <option value="unpaid">غير مدفوع</option>
          <option value="refunded">مُسترد</option>
        </select>
        <ChevronDown className="pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
      </div>

      {/* Zatca filter */}
      <div className="relative">
        <select
          value={zatcaFilter}
          onChange={e => onZatcaFilterChange(e.target.value as ZatcaStatus | "")}
          className="appearance-none rounded-xl border border-slate-200 bg-slate-50 py-2 pl-7 pr-4 text-sm font-medium text-slate-600 outline-none cursor-pointer hover:bg-white transition"
        >
          <option value="">كل حالات زاتكا</option>
          <option value="pending">معلّق</option>
          <option value="reported">مُبلَّغ</option>
          <option value="cleared">معتمد</option>
          <option value="rejected">مرفوض</option>
        </select>
        <ChevronDown className="pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
      </div>
    </>
  );
}
