import { Search, X, Loader2, RefreshCw, ChevronDown } from "lucide-react";
import { cn } from "@/shared/lib/utils";

const SHADOW = "rgba(53, 55, 81, 0.06) 0px 6px 24px 0px";

interface ClaimsFiltersProps {
  search: string;
  setSearch: (val: string) => void;
  companyFilter: string;
  setCompanyFilter: (val: string) => void;
  showCompDrop: boolean;
  setShowCompDrop: (val: boolean) => void;
  companies: string[];
  insurersLoading: boolean;
}

export function ClaimsFilters({
  search,
  setSearch,
  companyFilter,
  setCompanyFilter,
  showCompDrop,
  setShowCompDrop,
  companies,
  insurersLoading,
}: ClaimsFiltersProps) {
  return (
    <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-slate-100">
      {/* Left: send drafts */}
      <button className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 transition cursor-pointer">
        <RefreshCw className="h-4 w-4 text-slate-400" />
        إرسال المسودات
      </button>

      {/* Right: search + company filter */}
      <div className="flex items-center gap-2">
        {/* Search */}
        <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 w-64 focus-within:border-indigo-300 focus-within:bg-white transition">
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="رقم المطالبة أو العميل أو الفاتورة"
            className="flex-1 bg-transparent text-sm text-slate-700 placeholder:text-slate-400 outline-none text-right"
          />
          {search ? (
            <button
              onClick={() => setSearch("")}
              className="cursor-pointer text-slate-400 hover:text-slate-600"
            >
              <X className="h-4 w-4" />
            </button>
          ) : (
            <Search className="h-4 w-4 shrink-0 text-slate-400" />
          )}
        </div>

        {/* Company dropdown */}
        <div className="relative">
          <button
            onClick={() => setShowCompDrop(!showCompDrop)}
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 transition cursor-pointer"
          >
            {insurersLoading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : null}
            <span>{companyFilter}</span>
            <ChevronDown
              className={cn(
                "h-4 w-4 text-slate-400 transition-transform",
                showCompDrop && "rotate-180"
              )}
            />
          </button>
          {showCompDrop && (
            <div
              className="absolute top-full left-0 z-20 mt-1 w-48 rounded-xl border border-slate-100 bg-white py-1"
              style={{ boxShadow: SHADOW }}
            >
              {companies.map(c => (
                <button
                  key={c}
                  onClick={() => {
                    setCompanyFilter(c);
                    setShowCompDrop(false);
                  }}
                  className={cn(
                    "flex w-full items-center px-4 py-2 text-sm transition cursor-pointer text-right",
                    c === companyFilter
                      ? "bg-indigo-50 text-indigo-600 font-semibold"
                      : "text-slate-700 hover:bg-slate-50"
                  )}
                >
                  {c}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
