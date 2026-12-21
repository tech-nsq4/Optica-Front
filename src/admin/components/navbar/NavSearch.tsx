import { Search } from "lucide-react";

export function NavSearch() {
  return (
    <div
      role="search"
      className="hidden w-56 items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-4 py-1.5 transition focus-within:border-indigo-300 focus-within:bg-white sm:flex md:w-64"
    >
      <Search className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
      <input
        type="search"
        aria-label="بحث"
        placeholder="بحث..."
        className="flex-1 bg-transparent text-sm text-slate-600 outline-none placeholder:text-slate-400"
      />
    </div>
  );
}