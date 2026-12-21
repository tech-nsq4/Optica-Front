import { cn } from "@/shared/lib/utils";

interface Props {
  page: number;
  pageCount: number;
  total: number;
  onPage: (page: number) => void;
}

export function TablePagination({ page, pageCount, total, onPage }: Props) {
  if (pageCount <= 1) return null;

  return (
    <div className="flex items-center justify-between border-t border-slate-100 px-6 py-4">
      <p className="text-xs text-slate-500">
        عرض {(page - 1) * 25 + 1}–{Math.min(page * 25, total)} من {total}
      </p>
      <div className="flex items-center gap-2">
        <button
          disabled={page === 1}
          onClick={() => onPage(page - 1)}
          className="rounded-lg border-2 border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-30 transition"
        >
          السابق
        </button>
        {Array.from({ length: Math.min(pageCount, 5) }, (_, i) => {
          const p = i + 1;
          return (
            <button
              key={p}
              onClick={() => onPage(p)}
              className={cn(
                "rounded-lg px-3 py-1.5 text-xs font-bold transition",
                page === p
                  ? "bg-indigo-600 text-white"
                  : "border-2 border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              )}
            >
              {p}
            </button>
          );
        })}
        <button
          disabled={page === pageCount}
          onClick={() => onPage(page + 1)}
          className="rounded-lg border-2 border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-30 transition"
        >
          التالي
        </button>
      </div>
    </div>
  );
}
