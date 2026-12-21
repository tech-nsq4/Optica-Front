import { cn } from "@/shared/lib/utils";
import type { TabType } from "../hooks";

const TABS: { key: TabType; label: string }[] = [
  { key: "all", label: "الكل" },
  { key: "sale", label: "فواتير" },
  { key: "return", label: "إشعارات دائنة" },
];

export function InvoicesTabs({
  tab,
  onTabChange,
}: {
  tab: TabType;
  onTabChange: (t: TabType) => void;
}) {
  return (
    <div className="flex items-center rounded-xl border border-slate-200 bg-slate-50 p-1 gap-0.5">
      {TABS.map(t => (
        <button
          key={t.key}
          onClick={() => onTabChange(t.key)}
          className={cn(
            "rounded-lg px-4 py-1.5 text-sm font-semibold transition cursor-pointer",
            tab === t.key
              ? "bg-white text-indigo-600 shadow-sm"
              : "text-slate-500 hover:text-slate-700"
          )}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}
