import { cn } from "@/shared/lib/utils";
import { TABS, type Tab } from "../types";
import { SHADOW } from "./shared";

interface ReportsTabsProps {
  activeTab: Tab;
  setActiveTab: (tab: Tab) => void;
}

export function ReportsTabs({ activeTab, setActiveTab }: ReportsTabsProps) {
  return (
    <div className="rounded-2xl bg-white mb-5" style={{ boxShadow: SHADOW }}>
      <div role="tablist" className="flex overflow-x-auto border-b border-slate-100">
        {TABS.map(t => {
          const Icon = t.icon;
          const active = activeTab === t.key;
          return (
            <button
              type="button"
              role="tab"
              aria-selected={active}
              key={t.key}
              onClick={() => setActiveTab(t.key)}
              className={cn(
                "relative flex shrink-0 items-center gap-2 px-5 py-4 text-sm font-semibold transition cursor-pointer",
                active
                  ? "text-indigo-600 after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 after:bg-indigo-600"
                  : "text-slate-400 hover:text-slate-600"
              )}
            >
              <Icon className="h-4 w-4" />
              {t.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
