import { Download } from "lucide-react";
import { InvoicesTabs } from "./InvoicesTabs";
import { InvoicesFilters } from "./InvoicesFilters";
import type { TabType } from "../hooks";
import type { PaymentStatus, ZatcaStatus } from "@/admin/services/invoices.service";

export function InvoicesHeader({
  tab,
  search,
  payFilter,
  zatcaFilter,
  isFetching,
  isLoading,
  onTabChange,
  onSearchChange,
  onPayFilterChange,
  onZatcaFilterChange,
}: {
  tab: TabType;
  search: string;
  payFilter: PaymentStatus | "";
  zatcaFilter: ZatcaStatus | "";
  isFetching: boolean;
  isLoading: boolean;
  onTabChange: (t: TabType) => void;
  onSearchChange: (v: string) => void;
  onPayFilterChange: (v: PaymentStatus | "") => void;
  onZatcaFilterChange: (v: ZatcaStatus | "") => void;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white px-4 py-4 shadow-sm sm:px-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <p className="max-w-4xl text-xs leading-5 text-slate-500">
          كل مستند محفوظ بحالة تبليغه لزاتكا. لا يُحذف ولا يُعدَّل بعد إصداره،
          والتصحيح بإشعار دائن أو مدين.
        </p>
        <button className="flex shrink-0 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 transition cursor-pointer">
          <Download className="h-4 w-4 text-slate-400" />
          تصدير
        </button>
      </div>

      {/* Tabs + filters row */}
      <div className="flex flex-wrap items-center gap-3">
        <InvoicesTabs tab={tab} onTabChange={onTabChange} />

        <InvoicesFilters
          search={search}
          payFilter={payFilter}
          zatcaFilter={zatcaFilter}
          onSearchChange={onSearchChange}
          onPayFilterChange={onPayFilterChange}
          onZatcaFilterChange={onZatcaFilterChange}
        />

        {/* Live dot */}
        {isFetching && !isLoading && (
          <span
            className="h-1.5 w-1.5 rounded-full bg-indigo-400 animate-pulse"
            title="جاري التحديث"
          />
        )}
      </div>
    </div>
  );
}
