import { ChevronLeft, ChevronRight } from "lucide-react";

const SHADOW = "0 1px 3px 0 rgb(0 0 0 / .06), 0 1px 2px -1px rgb(0 0 0 / .04)";

export function ExpensesPagination({
  meta,
  onPageChange,
}: {
  page: number;
  meta: { current_page: number; per_page: number; total: number; last_page: number };
  onPageChange: (page: number) => void;
}) {
  const { current_page, last_page } = meta;

  if (last_page <= 1) return null;

  return (
    <div
      className="rounded-xl bg-white px-4 py-3 mt-5 flex items-center justify-between"
      style={{ boxShadow: SHADOW }}
    >
      <button
        onClick={() => onPageChange(current_page - 1)}
        disabled={current_page === 1}
        className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition"
      >
        <ChevronRight className="h-4 w-4" />
        السابق
      </button>

      <span className="text-sm text-slate-600">
        صفحة {current_page} من {last_page}
      </span>

      <button
        onClick={() => onPageChange(current_page + 1)}
        disabled={current_page === last_page}
        className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition"
      >
        التالي
        <ChevronLeft className="h-4 w-4" />
      </button>
    </div>
  );
}
