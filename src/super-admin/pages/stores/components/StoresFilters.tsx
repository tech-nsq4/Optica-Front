import { useEffect, useRef, useState } from "react";
import { Search, ChevronDown, X, Check, Layers } from "lucide-react";
import { cn } from "@/shared/lib/utils";

const SHADOW = "rgba(53, 55, 81, 0.06) 0px 6px 24px 0px";

type Filter = "all" | "active" | "trial" | "overdue" | "suspended";

interface StatusCounts { all: number; active: number; trial: number; overdue: number; suspended: number }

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
    { key: "all",       label: "الكل" },
    { key: "active",    label: "نشط" },
    { key: "trial",     label: "تجربة" },
    { key: "overdue",   label: "متأخر" },
    { key: "suspended", label: "موقوف" },
  ];

  return (
    <div
      className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-100 bg-white p-3"
      style={{ boxShadow: SHADOW }}
    >
      <div className="flex flex-wrap items-center gap-2">
        <div
          className="flex w-72 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 transition focus-within:border-indigo-400 focus-within:bg-white focus-within:ring-4 focus-within:ring-indigo-100"
        >
          <Search className="h-4 w-4 shrink-0 text-slate-400" />
          <input
            dir="rtl"
            placeholder="اسم المحل أو المالك أو الجوال"
            value={search}
            onChange={e => onSearchChange(e.target.value)}
            className="flex-1 bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400"
          />
          {search && (
            <button onClick={() => onSearchChange("")} className="cursor-pointer text-slate-300 transition hover:text-slate-500" aria-label="مسح البحث">
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <PlanSelect value={plan} onChange={onPlanChange} />
      </div>

      <div className="flex items-center gap-1 overflow-x-auto rounded-xl bg-slate-100 p-1">
        {tabs.map(t => {
          const selected = filter === t.key;
          const count = statusCounts?.[t.key];
          return (
            <button
              key={t.key}
              onClick={() => onFilterChange(t.key)}
              className={cn(
                "flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg px-3.5 py-1.5 text-sm font-semibold transition",
                selected
                  ? "bg-indigo-600 text-white shadow-sm shadow-indigo-200"
                  : "text-slate-500 hover:bg-white hover:text-slate-700"
              )}
            >
              {t.label}
              {count != null && (
                <span className={cn(
                  "rounded-md px-1.5 text-[11px] font-bold",
                  selected ? "bg-white/20 text-white" : "bg-white text-slate-500"
                )}>
                  {count.toLocaleString("en-US")}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export type { Filter };

function PlanSelect({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const current = plans.find(p => p.value === value) ?? plans[0];

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    const onKey  = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen(o => !o)}
        className={cn(
          "flex min-w-[10.5rem] cursor-pointer items-center gap-2 rounded-xl border bg-slate-50 px-3.5 py-2.5 text-sm font-medium transition hover:bg-slate-100",
          open ? "border-indigo-400 bg-white ring-4 ring-indigo-100" : "border-slate-200",
          value ? "text-indigo-700" : "text-slate-600"
        )}
      >
        <Layers className={cn("h-4 w-4 shrink-0", value ? "text-indigo-500" : "text-slate-400")} />
        <span className="flex-1 text-right">{current.label}</span>
        <ChevronDown className={cn("h-4 w-4 shrink-0 text-slate-400 transition-transform", open && "rotate-180")} />
      </button>

      {open && (
        <ul
          role="listbox"
          className="absolute right-0 top-full z-30 mt-2 w-full min-w-[12rem] overflow-hidden rounded-xl border border-slate-100 bg-white p-1.5"
          style={{ boxShadow: "rgba(53, 55, 81, 0.16) 0px 12px 32px -4px" }}
        >
          {plans.map(p => {
            const selected = p.value === value;
            return (
              <li key={p.value} role="option" aria-selected={selected}>
                <button
                  type="button"
                  onClick={() => { onChange(p.value); setOpen(false); }}
                  className={cn(
                    "flex w-full cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-2 text-sm transition",
                    selected
                      ? "bg-indigo-50 font-bold text-indigo-700"
                      : "font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-800"
                  )}
                >
                  {p.label}
                  {selected && <Check className="h-4 w-4 text-indigo-600" />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}