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
    <div className="mb-1 rounded-2xl border border-slate-200/80 bg-white px-5 py-5 shadow-sm sm:px-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm leading-6 text-slate-500">
          إدارة المصاريف التشغيلية والإدارية للفروع
        </p>
        {canManage && (
          <button
            type="button"
            onClick={onAddClick}
            className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-300"
          >
            <Plus className="h-4 w-4" />
            <span>مصروف جديد</span>
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 border-t border-slate-100 pt-4">
        {/* Category filter */}
        <div className="min-w-[200px] flex-1">
          <select
            value={categoryFilter}
            onChange={(e) => onCategoryFilterChange(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-700 transition focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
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
        <div className="flex flex-wrap items-center gap-2">
          <label className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 transition focus-within:border-indigo-400 focus-within:bg-white focus-within:ring-2 focus-within:ring-indigo-100">
            <Calendar className="h-4 w-4 text-slate-400" />
            <input
              type="date"
              value={fromDate}
              onChange={(e) => onFromDateChange(e.target.value)}
              className="w-[130px] cursor-pointer bg-transparent text-sm text-slate-700 focus:outline-none [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-0"
              placeholder="من تاريخ"
            />
          </label>
          <span className="text-slate-400 text-sm">إلى</span>
          <label className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 transition focus-within:border-indigo-400 focus-within:bg-white focus-within:ring-2 focus-within:ring-indigo-100">
            <Calendar className="h-4 w-4 text-slate-400" />
            <input
              type="date"
              value={toDate}
              onChange={(e) => onToDateChange(e.target.value)}
              className="w-[130px] cursor-pointer bg-transparent text-sm text-slate-700 focus:outline-none [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-0"
              placeholder="إلى تاريخ"
            />
          </label>
        </div>

        {/* Loading indicator */}
        {isFetching && !isLoading && (
          <div className="flex items-center gap-2 rounded-xl border border-indigo-100 bg-indigo-50/70 px-3 py-2 text-xs font-medium text-indigo-700">
            <span className="h-2 w-2 rounded-full bg-indigo-500 animate-pulse" />
            جاري التحديث
          </div>
        )}
      </div>
    </div>
  );
}
