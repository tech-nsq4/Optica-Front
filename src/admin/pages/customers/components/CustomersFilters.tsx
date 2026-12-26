import { Search, X, Clock, Building2 } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { SHADOW } from "../customersData";

interface Props {
  search: string;
  onSearchChange: (value: string) => void;
  filterB2B: boolean;
  onFilterB2BChange: (value: boolean) => void;
}

export function CustomersFilters({
  search,
  onSearchChange,
  filterB2B,
  onFilterB2BChange,
}: Props) {
  return (
    <div
      className="rounded-2xl bg-white px-5 py-4 mb-5 flex flex-wrap items-center gap-3"
      style={{ boxShadow: SHADOW }}
    >
      {/* Search */}
      <div className="flex flex-1 min-w-56 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 focus-within:border-indigo-300 focus-within:bg-white transition">
        <Search className="h-4 w-4 text-slate-400 shrink-0" />
        <input
          type="text"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="الاسم أو الجوال أو رقم الهوية"
          className="flex-1 bg-transparent text-sm text-slate-700 placeholder:text-slate-400 outline-none text-right"
        />
        {search && (
          <button
            onClick={() => onSearchChange("")}
            className="text-slate-400 hover:text-slate-600 cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* Late exam filter */}
      <button className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold border transition cursor-pointer bg-white text-slate-500 border-slate-200 hover:border-amber-300 hover:text-amber-600">
        <Clock className="h-3.5 w-3.5" />
        موعد الفحص السنوي متأخر
      </button>

      {/* B2B filter */}
      <button
        onClick={() => onFilterB2BChange(!filterB2B)}
        className={cn(
          "flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold border transition cursor-pointer",
          filterB2B
            ? "bg-indigo-50 text-indigo-700 border-indigo-300"
            : "bg-white text-slate-500 border-slate-200 hover:border-indigo-300 hover:text-indigo-600"
        )}
      >
        <Building2 className="h-3.5 w-3.5" />
        منشآت (B2B)
      </button>
    </div>
  );
}
