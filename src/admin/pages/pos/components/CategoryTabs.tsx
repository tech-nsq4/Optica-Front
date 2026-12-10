import { cn } from "@/shared/lib/utils";
import type { CategoryTab } from "../types";

interface CategoryTabsProps {
  tabs: CategoryTab[];
  activeSlug: string;
  onTabChange: (slug: string) => void;
}

export function CategoryTabs({ tabs, activeSlug, onTabChange }: CategoryTabsProps) {
  return (
    <div className="flex items-center gap-2 overflow-x-auto [&::-webkit-scrollbar]:hidden">
      {tabs.map(cat => (
        <button
          key={cat.slug}
          onClick={() => onTabChange(cat.slug)}
          className={cn(
            "flex shrink-0 items-center gap-1.5 rounded-md border px-3 py-1 text-xs font-semibold transition cursor-pointer",
            activeSlug === cat.slug
              ? "border-indigo-300 bg-indigo-50 text-indigo-700"
              : "border-slate-200 bg-white text-slate-500 hover:bg-slate-50"
          )}
        >
          {cat.label}
          <span className="text-[10px] opacity-70">{cat.count}</span>
        </button>
      ))}
    </div>
  );
}
