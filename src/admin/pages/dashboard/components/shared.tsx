import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { DASHBOARD_SHADOW } from "./adminDashboardData";
import { cn } from "@/shared/lib/utils";

export const CURRENCY = "ر.س";

export const dateStr = new Intl.DateTimeFormat("ar-SA-u-ca-gregory", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
}).format(new Date());

export const money = (n: number) =>
  n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const moneyFromHalalas = (n: number) => money((n ?? 0) / 100);

export const compact = (v: number) => (v >= 1000 ? `${+(v / 1000).toFixed(1)}k` : String(v));

export const greetingText = () => (new Date().getHours() < 12 ? "صباح الخير" : "مساء الخير");

export const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40";

export const scrollbar = "overflow-y-auto [&::-webkit-scrollbar]:hidden [scrollbar-width:none]";

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <section
      className={cn("flex h-full flex-col rounded-2xl bg-white p-5 ring-1 ring-slate-100", className)}
      style={{ boxShadow: DASHBOARD_SHADOW }}
    >
      {children}
    </section>
  );
}

export function CardHeader({
  title,
  icon: Icon,
  count,
  countTone = "indigo",
  aside,
}: {
  title: string;
  icon?: LucideIcon;
  count?: number;
  countTone?: "indigo" | "red";
  aside?: ReactNode;
}) {
  return (
    <div className="mb-4 flex shrink-0 items-center justify-between gap-3">
      <div className="flex items-center gap-2.5">
        {Icon && (
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
            <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
          </span>
        )}
        <h2 className="text-sm font-bold text-slate-800">{title}</h2>
        {count !== undefined && count > 0 && (
          <span
            className={cn(
              "flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-bold tabular-nums",
              countTone === "red" ? "bg-red-50 text-red-500" : "bg-indigo-50 text-indigo-600"
            )}
          >
            {count}
          </span>
        )}
      </div>
      {aside}
    </div>
  );
}

export function EmptyState({ icon: Icon, text }: { icon: LucideIcon; text: string }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-3 py-8">
      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-slate-50 text-slate-300 ring-8 ring-slate-50/60">
        <Icon className="h-7 w-7" aria-hidden="true" />
      </span>
      <p className="text-xs text-slate-400">{text}</p>
    </div>
  );
}

export function LinkButton({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "cursor-pointer rounded-full bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-500 transition hover:bg-indigo-50 hover:text-indigo-600",
        focusRing
      )}
    >
      {children}
    </button>
  );
}