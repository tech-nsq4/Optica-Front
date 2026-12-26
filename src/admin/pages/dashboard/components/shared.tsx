import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/shared/lib/utils";

export const CURRENCY = "ر.س";

export const dateStr = new Intl.DateTimeFormat("ar-SA-u-ca-gregory", {
  weekday: "long", day: "numeric", month: "long", year: "numeric",
  timeZone: "Asia/Riyadh",
}).format(new Date());

export const money = (n: number) =>
  n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const moneyFromHalalas = (n: number) => money((n ?? 0) / 100);
export const compact = (v: number) => (v >= 1000 ? `${+(v / 1000).toFixed(1)}k` : String(v));
export const greetingText = () => {
  const hour = Number(
    new Intl.DateTimeFormat("en-US", { hour: "numeric", hour12: false, timeZone: "Asia/Riyadh" })
      .format(new Date())
  );
  return hour < 12 ? "صباح الخير" : "مساء الخير";
};

export const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40";
export const scrollbar = "overflow-y-auto [&::-webkit-scrollbar]:hidden [scrollbar-width:none]";

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <section className={cn("flex h-full flex-col rounded-3xl bg-white p-6 shadow-[0_10px_40px_rgba(49,46,129,0.10)]", className)}>
      {children}
    </section>
  );
}

export function CardHeader({
  title, icon: Icon, count, countTone = "indigo", aside,
}: {
  title: string;
  icon?: LucideIcon;
  count?: number;
  countTone?: "indigo" | "red";
  aside?: ReactNode;
}) {
  const red = countTone === "red";
  return (
    <div className="mb-5 flex shrink-0 items-center justify-between gap-3">
      <div className="flex items-center gap-3">
        {Icon && (
          <span className={cn("flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-bl text-white shadow-lg",
            red ? "from-rose-400 to-rose-600 shadow-rose-200" : "from-indigo-500 to-violet-600 shadow-indigo-200")}>
            <Icon className="h-5 w-5" aria-hidden="true" />
          </span>
        )}
        <h2 className="text-base font-extrabold text-slate-900">{title}</h2>
        {count !== undefined && count > 0 && (
          <span className={cn("flex h-6 min-w-6 items-center justify-center rounded-full px-2 text-xs font-bold tabular-nums",
            red ? "bg-rose-100 text-rose-600" : "bg-indigo-100 text-indigo-700")}>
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
    <div className="flex flex-1 flex-col items-center justify-center gap-4 py-8">
      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-indigo-50 text-indigo-400 ring-8 ring-indigo-50/50">
        <Icon className="h-8 w-8" aria-hidden="true" />
      </span>
      <p className="text-sm text-slate-500">{text}</p>
    </div>
  );
}

export function LinkButton({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" onClick={onClick}
      className={cn("cursor-pointer rounded-full bg-indigo-50 px-4 py-1.5 text-xs font-bold text-indigo-700 transition hover:bg-indigo-600 hover:text-white", focusRing)}>
      {children}
    </button>
  );
}