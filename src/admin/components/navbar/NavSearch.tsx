import { Search } from "lucide-react";

export function NavSearch() {
  return (
    <div className="hidden sm:flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-4 py-1.5 w-56 md:w-64 focus-within:border-indigo-300 focus-within:bg-white transition">
      <Search className="h-3.5 w-3.5 text-slate-400 shrink-0" />
      <input
        type="text"
        placeholder="بحث..."
        className="flex-1 bg-transparent text-sm text-slate-600 placeholder:text-slate-400 outline-none"
      />
    </div>
  );
}
