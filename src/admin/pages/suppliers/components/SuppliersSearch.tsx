import { Search, X } from "lucide-react";

const SHADOW = "rgba(53, 55, 81, 0.06) 0px 6px 24px 0px";

export function SuppliersSearch({
  search,
  setSearch,
}: {
  search: string;
  setSearch: (v: string) => void;
}) {
  return (
    <div
      className="rounded-2xl bg-white px-5 py-4 mb-5"
      style={{ boxShadow: SHADOW }}
    >
      <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 focus-within:border-indigo-300 focus-within:bg-white transition">
        <Search className="h-4 w-4 text-slate-400 shrink-0" />
        <input
          type="text"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="ابحث بالاسم أو الجوال أو البريد"
          className="flex-1 bg-transparent text-sm text-slate-700 placeholder:text-slate-400 outline-none text-right"
        />
        {search && (
          <button
            onClick={() => setSearch("")}
            className="text-slate-400 hover:text-slate-600 cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}
