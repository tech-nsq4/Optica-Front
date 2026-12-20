import {
  Loader2,
  Database,
  Globe,
  ListTodo,
  MessageSquare,
  HardDrive,
  CreditCard,
  Archive,
  Wifi,
  Server,
} from "lucide-react";
import { cn } from "@/shared/lib/utils";
import type { HealthCheck } from "@/super-admin/services/health.service";
import { checkName, statusConfig, actionLabel } from "./statusData";

const SHADOW = "rgba(53, 55, 81, 0.06) 0px 6px 24px 0px";
const HIDE_SCROLL = "[&::-webkit-scrollbar]:hidden [scrollbar-width:none]";
const HEADERS = ["الخدمة", "الحالة", "المؤشر", "التفاصيل", ""];

const ICONS: Record<string, React.ElementType> = {
  application:      Server,
  database:         Database,
  queue:            ListTodo,
  zatca_production: Globe,
  zatca_simulation: Globe,
  sms:              MessageSquare,
  whatsapp:         Wifi,
  payment:          CreditCard,
  backup:           HardDrive,
};

const ICON_TONE: Record<string, string> = {
  ok:    "bg-emerald-50 text-emerald-500",
  warn:  "bg-orange-50 text-orange-400",
  error: "bg-red-50 text-red-500",
  down:  "bg-red-50 text-red-500",
};

interface Props {
  checks: HealthCheck[];
  loading?: boolean;
  onRunAction: (check: HealthCheck) => void;
  runningKey?: string | null;
}

export function ServicesTable({ checks, loading, onRunAction, runningKey }: Props) {
  return (
    <div
      dir="rtl"
      className="overflow-hidden rounded-2xl bg-white ring-1 ring-slate-100"
      style={{ boxShadow: SHADOW }}
    >
      <div className={cn("overflow-x-auto", HIDE_SCROLL)}>
        <table className="w-full">
          <thead>
            <tr className="bg-slate-50">
              {HEADERS.map((h, i) => (
                <th key={i} className="px-5 py-3 text-right text-xs font-semibold text-slate-400">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading &&
              [0, 1, 2, 3, 4].map((i) => (
                <tr key={i}>
                  <td colSpan={HEADERS.length} className="px-5 py-4">
                    <div className="h-5 animate-pulse rounded bg-slate-50" />
                  </td>
                </tr>
              ))}

            {!loading && checks.length === 0 && (
              <tr>
                <td colSpan={HEADERS.length} className="py-12 text-center text-sm text-slate-400">
                  لا توجد بيانات
                </td>
              </tr>
            )}

            {!loading &&
              checks.map((c) => {
                const cfg = statusConfig(c.status);
                const Icon = ICONS[c.key] ?? Archive;
                const firstAction = c.actions?.[0];
                const isRunning = runningKey === c.key;

                return (
                  <tr key={c.key} className="transition hover:bg-slate-50/70">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <span
                          className={cn(
                            "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
                            ICON_TONE[c.status] ?? ICON_TONE.error
                          )}
                        >
                          <Icon className="h-[18px] w-[18px]" />
                        </span>
                        <span className="text-sm font-bold text-slate-800">{checkName(c)}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={cn(
                          "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold",
                          cfg.color
                        )}
                      >
                        <span className={cn("h-1.5 w-1.5 rounded-full", cfg.dot)} />
                        {cfg.label}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 font-mono text-sm font-semibold text-slate-700">
                      {c.metric ?? "—"}
                    </td>
                    <td
                      dir="auto"
                      className="max-w-xs px-5 py-3.5 text-start text-xs text-slate-500"
                    >
                      {c.detail || "—"}
                    </td>
                    <td className="px-5 py-3.5 text-left">
                      {firstAction && (
                        <button
                          onClick={() => onRunAction(c)}
                          disabled={isRunning}
                          className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-600 ring-1 ring-slate-100 transition hover:bg-indigo-50 hover:text-indigo-600 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {isRunning && <Loader2 className="h-3 w-3 animate-spin" />}
                          {actionLabel(firstAction)}
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
          </tbody>
        </table>
      </div>
    </div>
  );
}