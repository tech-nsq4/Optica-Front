import { Search, ChevronDown } from "lucide-react";
import { cn } from "@/shared/lib/utils";

const SHADOW = "rgba(53, 55, 81, 0.06) 0px 6px 24px 0px";

type Filter = "all" | "active" | "trial" | "overdue" | "suspended";

interface StatusCounts {
  all: number;
  active: number;
  trial: number;
  overdue: number;
  suspended: number;
}

interface Props {
  filter: Filter;
  search: string;
  plan: string;
  statusCounts?: StatusCounts;
  onFilterChange: (f: Filter) => void;
  onSearchChange: (s: string) => void;
  onPlanChange:   (p: string) => void;
}

const plans = [
  { value: "",             label: "كل الباقات" },
  { value: "basic",        label: "أساسية" },
  { value: "professional", label: "احترافية" },
  { value: "enterprise",   label: "مؤسسات" },
];

export function StoresFilters({ filter, search, plan, statusCounts, onFilterChange, onSearchChange, onPlanChange }: Props) {
  const tabs: { key: Filter; label: string }[] = [
    { key: "all",       label: `الكل${statusCounts ? ` ${statusCounts.all}` : ""}` },
    { key: "active",    label: `نشط${statusCounts ? ` ${statusCounts.active}` : ""}` },
    { key: "trial",     label: `تجربة${statusCounts ? ` ${statusCounts.trial}` : ""}` },
    { key: "overdue",   label: `متأخر${statusCounts ? ` ${statusCounts.overdue}` : ""}` },
    { key: "suspended", label: `موقوف${statusCounts ? ` ${statusCounts.suspended}` : ""}` },
  ];

  return (
    <div className="flex items-center justify-between gap-3">
      {/* يسار — Search + Plan */}
      <div className="flex items-center gap-2">
        <div
          className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 w-64 focus-within:border-indigo-400 transition"
          style={{ boxShadow: SHADOW }}
        >
          <Search className="h-3.5 w-3.5 text-slate-400 shrink-0" />
          <input
            dir="rtl"
            placeholder="اسم المحل أو المالك أو الجوال"
            value={search}
            onChange={e => onSearchChange(e.target.value)}
            className="flex-1 bg-transparent text-sm text-slate-600 placeholder:text-slate-300 outline-none"
          />
        </div>

        <div className="relative rounded-lg border border-slate-200 bg-white overflow-hidden" style={{ boxShadow: SHADOW }}>
          <select
            dir="rtl"
            value={plan}
            onChange={e => onPlanChange(e.target.value)}
            className="appearance-none bg-transparent pl-8 pr-3 py-2 text-sm text-slate-600 outline-none cursor-pointer"
          >
            {plans.map(p => <option key={p.value} value={p.value}>{p.label}</option>)}
          </select>
          <ChevronDown className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
        </div>
      </div>

      {/* يمين — Filter tabs */}
      <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white p-1" style={{ boxShadow: SHADOW }}>
        {tabs.map(t => (
          <button
            key={t.key}
            onClick={() => onFilterChange(t.key)}
            className={cn(
              "rounded-lg px-4 py-1.5 text-sm font-medium transition cursor-pointer",
              filter === t.key
                ? "bg-indigo-600 text-white shadow-sm"
                : "text-slate-500 hover:bg-slate-50 hover:text-slate-700"
            )}
          >
            {t.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export type { Filter };
