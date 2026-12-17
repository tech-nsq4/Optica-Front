import { Plus, Search } from "lucide-react";
import { useHasPermission } from "@/admin/hooks/usePermissions";
import type { PurchaseStatus } from "@/admin/services/purchases.service";

const SHADOW = "0 1px 3px 0 rgb(0 0 0 / .06), 0 1px 2px -1px rgb(0 0 0 / .04)";

const STATUS_OPTIONS: { value: PurchaseStatus | ""; label: string }[] = [
  { value: "", label: "الكل" },
  { value: "draft", label: "مسودة" },
  { value: "unpaid", label: "غير مدفوعة" },
  { value: "partial", label: "دفع جزئي" },
  { value: "paid", label: "مدفوعة" },
  { value: "posted", label: "مرحّلة" },
];

export function PurchasesHeader({
  statusFilter,
  search,
  isFetching,
  isLoading,
  onStatusFilterChange,
  onSearchChange,
  onAddClick,
}: {
  statusFilter: PurchaseStatus | "";
  search: string;
  isFetching: boolean;
  isLoading: boolean;
  onStatusFilterChange: (v: PurchaseStatus | "") => void;
  onSearchChange: (v: string) => void;
  onAddClick: () => void;
}) {
  const canManage = useHasPermission("purchases.manage");

  return (
    <div
      className="rounded-2xl bg-white px-6 py-5 mb-5"
      style={{ boxShadow: SHADOW }}
    >
      <div className="flex items-start justify-between gap-4 mb-5">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">المشتريات</h1>
          <p className="text-xs text-slate-400 mt-1">
            إدارة فواتير الشراء من الموردين وترحيلها للمخزون
          </p>
        </div>
        {canManage && (
          <button
            onClick={onAddClick}
            className="flex shrink-0 items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 transition cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            فاتورة شراء جديدة
          </button>
        )}
      </div>

      {/* Filters row */}
      <div className="flex flex-wrap items-center gap-3">
        {/* Status filter */}
        <select
          value={statusFilter}
          onChange={(e) => onStatusFilterChange(e.target.value as PurchaseStatus | "")}
          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
        >
          {STATUS_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>

        {/* Search */}
        <div className="relative flex-1 min-w-[240px]">
          <Search className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="بحث برقم الفاتورة أو المورد..."
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-white py-2 pr-10 pl-4 text-sm text-slate-700 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
          />
        </div>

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
