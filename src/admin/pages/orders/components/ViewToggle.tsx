import { LayoutGrid, List } from "lucide-react";
import { cn } from "@/shared/lib/utils";

interface ViewToggleProps {
  view: "board" | "table";
  onViewChange: (view: "board" | "table") => void;
  isFetching: boolean;
  isLoading: boolean;
}

export function ViewToggle({ view, onViewChange, isFetching, isLoading }: ViewToggleProps) {
  return (
    <div className="flex items-center gap-2 mr-auto">
      {isFetching && !isLoading && (
        <span
          className="h-1.5 w-1.5 rounded-full bg-indigo-400 animate-pulse"
          title="جاري التحديث"
        />
      )}
      <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1">
        <button
          onClick={() => onViewChange("board")}
          className={cn(
            "flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer",
            view === "board"
              ? "bg-white text-indigo-600 shadow-sm"
              : "text-slate-400 hover:text-slate-600",
          )}
        >
          <LayoutGrid className="h-3.5 w-3.5" />
          لوحة
        </button>
        <button
          onClick={() => onViewChange("table")}
          className={cn(
            "flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer",
            view === "table"
              ? "bg-white text-indigo-600 shadow-sm"
              : "text-slate-400 hover:text-slate-600",
          )}
        >
          <List className="h-3.5 w-3.5" />
          جدول
        </button>
      </div>
    </div>
  );
}
