import { ChevronLeft, ChevronRight } from "lucide-react";

export function InvoicesPagination({
  page,
  meta,
  onPageChange,
}: {
  page: number;
  meta: {
    current_page: number;
    last_page: number;
  };
  onPageChange: (page: number) => void;
}) {
  if (meta.last_page <= 1) return null;

  return (
    <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3">
      <button
        onClick={() => onPageChange(Math.max(1, page - 1))}
        disabled={page === 1}
        className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
      >
        <ChevronRight className="h-4 w-4" />
        السابق
      </button>
      <span className="text-xs text-slate-500">
        صفحة {meta.current_page} من {meta.last_page}
      </span>
      <button
        onClick={() => onPageChange(Math.min(meta.last_page, page + 1))}
        disabled={page === meta.last_page}
        className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
      >
        التالي
        <ChevronLeft className="h-4 w-4" />
      </button>
    </div>
  );
}
