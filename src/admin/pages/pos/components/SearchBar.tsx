import { Search, X, QrCode } from "lucide-react";

interface SearchBarProps {
  search: string;
  onSearchChange: (value: string) => void;
  onShowBarcode: () => void;
}

export function SearchBar({ search, onSearchChange, onShowBarcode }: SearchBarProps) {
  return (
    <div className="flex items-center gap-2">
      <div className="flex w-72 items-center gap-2 rounded-xl bg-slate-100/80 px-3 py-2.5 transition focus-within:bg-white focus-within:shadow-[0_6px_20px_-8px_rgba(79,70,229,.35)]">
        {search ? (
          <button onClick={() => onSearchChange("")} className="cursor-pointer text-slate-400 hover:text-slate-600">
            <X className="h-4 w-4" />
          </button>
        ) : (
          <Search className="h-4 w-4 shrink-0 text-slate-400" />
        )}
        <input
          type="text"
          value={search}
          onChange={e => onSearchChange(e.target.value)}
          placeholder="اسم الصنف أو الماركة أو الباركود أو SKU..."
          className="flex-1 bg-transparent text-right text-xs text-slate-700 outline-none placeholder:text-slate-400"
        />
      </div>
      <button
        onClick={onShowBarcode}
        aria-label="مسح الباركود"
        className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl bg-white text-slate-500 shadow-[0_2px_4px_rgba(15,23,42,.04),0_8px_20px_-8px_rgba(15,23,42,.18)] transition hover:text-indigo-600"
      >
        <QrCode className="h-4 w-4" />
      </button>
    </div>
  );
}