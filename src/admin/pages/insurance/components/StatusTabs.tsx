import { cn } from "@/shared/lib/utils";
import { STATUS_TABS, type StatusTab } from "../types";
import { MOCK_CLAIMS } from "../types";

interface StatusTabsProps {
  statusTab: StatusTab;
  setStatusTab: (tab: StatusTab) => void;
}

export function StatusTabs({ statusTab, setStatusTab }: StatusTabsProps) {
  return (
    <div className="relative flex overflow-x-auto [&::-webkit-scrollbar]:hidden">
      <div className="absolute bottom-0 left-0 right-0 h-px bg-slate-200" />
      {STATUS_TABS.map(t => (
        <button
          key={t}
          onClick={() => setStatusTab(t)}
          className={cn(
            "relative shrink-0 px-5 pb-3 pt-3 text-sm font-semibold transition cursor-pointer whitespace-nowrap",
            statusTab === t
              ? "text-indigo-600 after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 after:bg-indigo-600 after:rounded-full"
              : "text-slate-400 hover:text-slate-600"
          )}
        >
          {t}
          {t !== "الكل" && (
            <span
              className={cn(
                "mr-1.5 rounded-full px-1.5 py-0.5 text-[10px] font-bold",
                statusTab === t
                  ? "bg-indigo-100 text-indigo-600"
                  : "bg-slate-100 text-slate-400"
              )}
            >
              {MOCK_CLAIMS.filter(c => c.status === t).length}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}
