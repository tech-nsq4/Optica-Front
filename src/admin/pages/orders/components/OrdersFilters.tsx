import { Search, ChevronDown, X } from "lucide-react";
import { cn } from "@/shared/lib/utils";

interface Props {
  search: string;
  onSearchChange: (value: string) => void;
  labFilter: string;
  onLabFilterChange: (value: string) => void;
  allLabs: string[];
  lateOnly: boolean;
  onLateOnlyChange: (value: boolean) => void;
}

export function OrdersFilters({
  search,
  onSearchChange,
  labFilter,
  onLabFilterChange,
  allLabs,
  lateOnly,
  onLateOnlyChange,
}: Props) {
  return (
    <>
      {/* Search */}
      <div className="flex flex-1 min-w-48 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 focus-within:border-indigo-300 focus-within:bg-white transition">
        <Search className="h-4 w-4 text-slate-400 shrink-0" />
        <input
          type="text"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="رقم الطلب أو اسم العميل"
          className="flex-1 bg-transparent text-sm text-slate-700 placeholder:text-slate-400 outline-none text-right"
        />
        {search && (
          <button
            onClick={() => onSearchChange("")}
            className="text-slate-400 hover:text-slate-600 cursor-pointer"
            aria-label="مسح البحث"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Lab filter */}
      <div className="relative">
        <select
          value={labFilter}
          onChange={(e) => onLabFilterChange(e.target.value)}
          className="appearance-none rounded-xl border border-slate-200 bg-slate-50 pl-8 pr-4 py-2 text-sm font-medium text-slate-600 outline-none cursor-pointer hover:bg-white transition"
        >
          <option value="all">كل المعامل</option>
          {allLabs.map((l) => (
            <option key={l} value={l}>
              {l}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
      </div>

      {/* Late filter */}
      <button
        onClick={() => onLateOnlyChange(!lateOnly)}
        className={cn(
          "flex items-center gap-1.5 rounded-xl border px-3 py-2 text-sm font-semibold transition cursor-pointer",
          lateOnly
            ? "border-rose-300 bg-rose-50 text-rose-600"
            : "border-slate-200 bg-slate-50 text-slate-600 hover:bg-white"
        )}
      >
        <span
          className={cn(
            "h-2 w-2 rounded-full",
            lateOnly ? "bg-rose-500 animate-pulse" : "bg-slate-300"
          )}
        />
        المتأخرة فقط
      </button>
    </>
  );
}
