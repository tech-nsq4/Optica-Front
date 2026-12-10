import type { ReactNode } from "react";
import { DASHBOARD_SHADOW } from "./adminDashboardData";
import { cn } from "@/shared/lib/utils";
import type { PackageCheck } from "lucide-react";

// ─── Constants ────────────────────────────────────────────────────────────────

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

export const scrollbar =
  "overflow-y-auto [&::-webkit-scrollbar]:w-1 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-slate-200";

// ─── Shared Components ────────────────────────────────────────────────────────

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <section
      className={cn("flex h-full flex-col rounded-2xl border border-slate-200/70 bg-white p-5", className)}
      style={{ boxShadow: DASHBOARD_SHADOW }}
    >
      {children}
    </section>
  );
}

export function CardHeader({
  title,
  count,
  countTone = "indigo",
  aside,
}: {
  title: string;
  count?: number;
  countTone?: "indigo" | "red";
  aside?: ReactNode;
}) {
  return (
    <div className="mb-4 flex shrink-0 items-center justify-between gap-3">
      <div className="flex items-center gap-2">
        <h2 className="text-sm font-semibold text-slate-800">{title}</h2>
        {count !== undefined && (
          <span
            className={cn(
              "flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-xs font-semibold tabular-nums",
              countTone === "red" ? "bg-red-50 text-red-600" : "bg-indigo-50 text-indigo-600",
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

export function EmptyState({ icon: Icon, text }: { icon: typeof PackageCheck; text: string }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-2 py-8 text-slate-400">
      <Icon className="h-6 w-6" aria-hidden="true" />
      <p className="text-sm">{text}</p>
    </div>
  );
}