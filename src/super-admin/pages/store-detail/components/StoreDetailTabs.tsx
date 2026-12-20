import { LayoutGrid, CreditCard, ShieldCheck, Users, History, type LucideIcon } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { SHADOW } from "./ui";

export const DETAIL_TABS: { key: string; label: string; icon: LucideIcon }[] = [
  { key: "overview",     label: "نظرة عامة",           icon: LayoutGrid },
  { key: "subscription", label: "الاشتراك والفواتير", icon: CreditCard },
  { key: "zatka",        label: "الفروع وزاتكا",       icon: ShieldCheck },
  { key: "users",        label: "المستخدمون",          icon: Users },
  { key: "log",          label: "سجل المنصة",          icon: History },
];

interface Props {
  active: string;
  onChange: (key: string) => void;
  counts?: Partial<Record<string, number>>;
}

export function StoreDetailTabs({ active, onChange, counts }: Props) {
  return (
    <div
      role="tablist"
      className="flex items-center gap-1 overflow-x-auto rounded-2xl border border-slate-100 bg-white p-1.5"
      style={{ boxShadow: SHADOW }}
    >
      {DETAIL_TABS.map(t => {
        const selected = active === t.key;
        const Icon = t.icon;
        const count = counts?.[t.key];
        return (
          <button
            key={t.key}
            role="tab"
            aria-selected={selected}
            onClick={() => onChange(t.key)}
            className={cn(
              "flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-xl px-4 py-2.5 text-sm font-semibold transition",
              selected
                ? "bg-indigo-600 text-white shadow-sm shadow-indigo-200"
                : "text-slate-500 hover:bg-slate-50 hover:text-slate-700"
            )}
          >
            <Icon className="h-4 w-4" />
            {t.label}
            {count != null && count > 0 && (
              <span className={cn(
                "rounded-md px-1.5 text-[11px] font-bold",
                selected ? "bg-white/20 text-white" : "bg-slate-100 text-slate-500"
              )}>
                {count.toLocaleString("en-US")}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}