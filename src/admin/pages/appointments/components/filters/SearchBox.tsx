import { Search, X } from "lucide-react";

interface Props {
  value: string;
  onChange: (value: string) => void;
}

export function SearchBox({ value, onChange }: Props) {
  return (
    <div className="flex flex-1 min-w-44 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 focus-within:border-indigo-300 focus-within:bg-white transition">
      <Search className="h-4 w-4 text-slate-400 shrink-0" />
      <input
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder="ابحث بالاسم أو الجوال"
        className="flex-1 bg-transparent text-sm text-slate-700 placeholder:text-slate-400 outline-none text-right"
      />
      {value && (
        <button onClick={() => onChange("")} className="text-slate-400 hover:text-slate-600 cursor-pointer">
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
