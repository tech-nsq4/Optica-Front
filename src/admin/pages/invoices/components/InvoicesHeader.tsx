import { Download } from "lucide-react";
import { InvoicesTabs } from "./InvoicesTabs";
import { InvoicesFilters } from "./InvoicesFilters";
import type { TabType } from "../hooks";
import type { PaymentStatus, ZatcaStatus } from "@/admin/services/invoices.service";

const SHADOW = "0 1px 3px 0 rgb(0 0 0 / .06), 0 1px 2px -1px rgb(0 0 0 / .04)";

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
    <div
      className="rounded-2xl bg-white px-6 py-5 mb-5"
      style={{ boxShadow: SHADOW }}
    >
      <div className="flex items-start justify-between gap-4 mb-5">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            الفواتير والمرتجعات
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            كل مستند محفوظ بحالة تبليغه لزاتكا. لا يُحذف ولا يُعدَّل بعد إصداره،
            والتصحيح بإشعار دائن أو مدين.
          </p>
        </div>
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
