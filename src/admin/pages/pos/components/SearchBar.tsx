import { Search, X, QrCode } from "lucide-react";

interface SearchBarProps {
  search: string;
  onSearchChange: (value: string) => void;
  onShowBarcode: () => void;
}

export function SearchBar({ search, onSearchChange, onShowBarcode }: SearchBarProps) {
  return (
    <div className="flex items-center gap-2">
      <div className="flex w-72 items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 focus-within:border-indigo-400 focus-within:bg-white transition">
        {search ? (
          <button onClick={() => onSearchChange("")} className="text-slate-400 hover:text-slate-600 cursor-pointer">
            <X className="h-4 w-4" />
          </button>
        ) : (
          <Search className="h-4 w-4 text-slate-400 shrink-0" />
        )}
        <input
          type="text"
          value={search}
          onChange={e => onSearchChange(e.target.value)}
          placeholder="اسم الصنف أو الماركة أو الباركود أو SKU..."
          className="flex-1 bg-transparent text-xs text-slate-700 placeholder:text-slate-400 outline-none text-right"
        />
      </div>
      <button
        onClick={onShowBarcode}
        className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-500 hover:bg-slate-100 transition cursor-pointer"
      >
        <QrCode className="h-4 w-4" />
      </button>
    </div>
  );
}
