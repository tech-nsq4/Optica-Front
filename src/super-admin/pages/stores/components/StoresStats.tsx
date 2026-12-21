import { Store, CheckCircle2, Clock, AlertTriangle, Wallet } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { toSAR } from "@/shared/lib/format";
import type { Subscriber } from "@/super-admin/services/subscribers.service";
import type { Filter } from "./StoresFilters";

interface Counts { all: number; active: number; trial: number; overdue: number; suspended: number }

interface Props {
  counts?: Counts;
  subscribers: Subscriber[];
  active: Filter;
  onSelect: (f: Filter) => void;
}

const SHADOW = "rgba(53, 55, 81, 0.06) 0px 6px 24px 0px";

const cards_config = [
  { key: "all",     label: "كل المحلات", icon: Store,         bg: "bg-indigo-500",  light: "bg-indigo-50",  text: "text-indigo-600",  ring: "ring-indigo-400"  },
  { key: "active",  label: "نشط",        icon: CheckCircle2,  bg: "bg-emerald-500", light: "bg-emerald-50", text: "text-emerald-600", ring: "ring-emerald-400" },
  { key: "trial",   label: "تجربة",      icon: Clock,         bg: "bg-sky-500",     light: "bg-sky-50",     text: "text-sky-600",     ring: "ring-sky-400"     },
  { key: "overdue", label: "متأخر",      icon: AlertTriangle, bg: "bg-red-500",     light: "bg-red-50",     text: "text-red-500",     ring: "ring-red-400"     },
  { key: "mrr",     label: "إيراد الصفحة", icon: Wallet,      bg: "bg-amber-500",   light: "bg-amber-50",   text: "text-amber-600",   ring: ""                 },
] as const;

export function StoresStats({ counts, subscribers, active, onSelect }: Props) {
  const pageMRR = subscribers.reduce((a, s) => a + toSAR(s.subscription?.monthly_amount ?? 0), 0);

  const values: Record<string, string> = {
    all:     fmt(counts?.all),
    active:  fmt(counts?.active),
    trial:   fmt(counts?.trial),
    overdue: fmt(counts?.overdue),
    mrr:     `${pageMRR.toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 2 })} ر.س`,
  };

  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
      {cards_config.map(c => {
        const Icon = c.icon;
        const clickable = c.key !== "mrr";
        const selected  = clickable && active === (c.key as Filter);

        return (
          <button
            key={c.key}
            type="button"
            disabled={!clickable}
            onClick={() => clickable && onSelect(c.key as Filter)}
            className={cn(
              "group relative overflow-hidden rounded-2xl bg-white p-4 text-right transition duration-200",
              clickable ? "cursor-pointer hover:-translate-y-0.5 hover:shadow-lg" : "cursor-default",
              selected ? `ring-2 ${c.ring}` : ""
            )}
            style={{ boxShadow: SHADOW }}
          >
            {/* top color bar */}
            <div className={cn("absolute inset-x-0 top-0 h-1 rounded-t-2xl", c.bg)} />

            <div className="flex items-center justify-between gap-2 pt-1">
              {/* value */}
              <span className={cn("text-2xl font-black tracking-tight", c.text)}>
                {values[c.key]}
              </span>
              {/* icon */}
              <span className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-xl", c.light, c.text)}>
                <Icon className="h-5 w-5" />
              </span>
            </div>

            <p className="mt-2 text-xs font-semibold text-slate-400">{c.label}</p>

            {/* selected indicator */}
            {selected && (
              <div className={cn("mt-2 h-1 w-full rounded-full opacity-30", c.bg)} />
            )}
          </button>
        );
      })}
    </div>
  );
}

function fmt(n?: number) {
  return n == null ? "—" : n.toLocaleString("en-US");
}
