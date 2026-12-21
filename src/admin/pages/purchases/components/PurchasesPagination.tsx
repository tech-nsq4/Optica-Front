import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/shared/lib/utils";

interface Meta {
  current_page: number;
  per_page: number;
  total: number;
  last_page: number;
}

export function PurchasesPagination({
  page,
  meta,
  onPageChange,
}: {
  page: number;
  meta: Meta;
  onPageChange: (p: number) => void;
}) {
  if (meta.last_page <= 1) return null;

  const canPrev = page > 1;
  const canNext = page < meta.last_page;

  return (
    <div className="mt-5 flex items-center justify-center gap-2">
      <button
        onClick={() => canPrev && onPageChange(page - 1)}
        disabled={!canPrev}
        className={cn(
          "flex h-9 w-9 items-center justify-center rounded-lg border transition",
          canPrev
            ? "border-slate-200 bg-white hover:bg-slate-50 text-slate-600"
            : "border-slate-100 bg-slate-50 text-slate-300 cursor-not-allowed"
        )}
      >
        <ChevronRight className="h-4 w-4" />
      </button>

      {Array.from({ length: meta.last_page }, (_, i) => i + 1).map((p) => (
        <button
          key={p}
          onClick={() => onPageChange(p)}
          className={cn(
            "flex h-9 min-w-[2.25rem] items-center justify-center rounded-lg border px-3 text-sm font-medium transition",
            p === page
              ? "border-indigo-500 bg-indigo-50 text-indigo-600"
              : "border-slate-200 bg-white hover:bg-slate-50 text-slate-600"
          )}
        >
          {p}
        </button>
      ))}

      <button
        onClick={() => canNext && onPageChange(page + 1)}
        disabled={!canNext}
        className={cn(
          "flex h-9 w-9 items-center justify-center rounded-lg border transition",
          canNext
            ? "border-slate-200 bg-white hover:bg-slate-50 text-slate-600"
            : "border-slate-100 bg-slate-50 text-slate-300 cursor-not-allowed"
        )}
      >
        <ChevronLeft className="h-4 w-4" />
      </button>
    </div>
  );
}
