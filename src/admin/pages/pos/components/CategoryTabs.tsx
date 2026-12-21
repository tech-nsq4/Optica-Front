import { cn } from "@/shared/lib/utils";
import type { CategoryTab } from "../types";

interface CategoryTabsProps {
  tabs: CategoryTab[];
  activeSlug: string;
  onTabChange: (slug: string) => void;
}

export function CategoryTabs({ tabs, activeSlug, onTabChange }: CategoryTabsProps) {
  return (
    <div className="flex items-center gap-2 overflow-x-auto py-1 [&::-webkit-scrollbar]:hidden">
      {tabs.map(cat => {
        const active = activeSlug === cat.slug;
        return (
          <button
            key={cat.slug}
            onClick={() => onTabChange(cat.slug)}
            className={cn(
              "flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition duration-150",
              active
                ? "bg-indigo-600 text-white shadow-[0_8px_18px_-6px_rgba(79,70,229,.6)]"
                : "bg-slate-100/80 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
            )}
          >
            {cat.label}
            <span className={cn("rounded-full px-1.5 text-[10px] font-bold", active ? "bg-white/25" : "bg-white text-slate-500")}>
              {cat.count}
            </span>
          </button>
        );
      })}
    </div>
  );
}