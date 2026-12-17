import { Plus, Calendar } from "lucide-react";
import { useHasPermission } from "@/admin/hooks/usePermissions";
import { useExpenseCategories } from "@/admin/hooks/useExpenses";

export function ExpensesHeader({
  categoryFilter,
  fromDate,
  toDate,
  isFetching,
  isLoading,
  onCategoryFilterChange,
  onFromDateChange,
  onToDateChange,
  onAddClick,
}: {
  categoryFilter: string;
  fromDate: string;
  toDate: string;
  isFetching: boolean;
  isLoading: boolean;
  onCategoryFilterChange: (v: string) => void;
  onFromDateChange: (v: string) => void;
  onToDateChange: (v: string) => void;
  onAddClick: () => void;
}) {
  const canManage = useHasPermission("expenses.manage");
  const { data: categoriesData } = useExpenseCategories();
  const categories = categoriesData?.data.categories ?? [];

  return (
    <div
      className="rounded-2xl bg-white px-6 py-6 mb-5 border border-slate-100"
      style={{ boxShadow: "0 1px 3px 0 rgb(0 0 0 / .06), 0 1px 2px -1px rgb(0 0 0 / .04)" }}
    >
      {/* Title and action */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 mb-1">المصاريف</h1>
          <p className="text-sm text-slate-500">
            إدارة المصاريف التشغيلية والإدارية للفروع
          </p>
        </div>
        {canManage && (
          <button
            onClick={onAddClick}
            className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 transition-all shadow-sm"
          >
            <Plus className="h-4 w-4" />
            <span>مصروف جديد</span>
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 pt-5 border-t border-slate-100">
        {/* Category filter */}
        <div className="flex-1 min-w-[200px] max-w-[280px]">
          <select
            value={categoryFilter}
            onChange={(e) => onCategoryFilterChange(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-700 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100 transition-all"
          >
            <option value="">كل الفئات</option>
            {categories.map((cat) => (
              <option key={cat.key} value={cat.key}>
                {cat.label}
              </option>
            ))}
          </select>
        </div>

        {/* Date range */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 focus-within:border-indigo-500 focus-within:bg-white focus-within:ring-2 focus-within:ring-indigo-100 transition-all">
            <Calendar className="h-4 w-4 text-slate-400" />
            <input
              type="date"
              value={fromDate}
              onChange={(e) => onFromDateChange(e.target.value)}
              className="w-[130px] bg-transparent text-sm text-slate-700 focus:outline-none"
              placeholder="من تاريخ"
            />
          </div>
          <span className="text-slate-400 text-sm">إلى</span>
          <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 focus-within:border-indigo-500 focus-within:bg-white focus-within:ring-2 focus-within:ring-indigo-100 transition-all">
            <Calendar className="h-4 w-4 text-slate-400" />
            <input
              type="date"
              value={toDate}
              onChange={(e) => onToDateChange(e.target.value)}
              className="w-[130px] bg-transparent text-sm text-slate-700 focus:outline-none"
              placeholder="إلى تاريخ"
            />
          </div>
        </div>

        {/* Loading indicator */}
        {isFetching && !isLoading && (
          <div className="flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600">
            <span className="h-2 w-2 rounded-full bg-indigo-500 animate-pulse" />
            جاري التحديث
          </div>
        )}
      </div>
    </div>
  );
}
