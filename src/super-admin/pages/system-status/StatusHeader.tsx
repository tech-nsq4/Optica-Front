import { RefreshCw, Loader2, Activity } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import type { HealthMeta, HealthCheck } from "@/super-admin/services/health.service";
import { statusConfig, timeAgo } from "./statusData";

const SHADOW = "rgba(53, 55, 81, 0.06) 0px 6px 24px 0px";

interface Props {
  meta?: HealthMeta;
  checks?: HealthCheck[];
  onRefresh: () => void;
  refreshing?: boolean;
}

export function StatusHeader({ meta, checks = [], onRefresh, refreshing }: Props) {
  const overall = meta ? statusConfig(meta.overall_status) : null;
  const okCount = checks.filter((c) => c.status === "ok").length;

  return (
    <div
      dir="rtl"
      className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-white px-5 py-4 ring-1 ring-slate-100"
      style={{ boxShadow: SHADOW }}
    >
      <div className="flex items-center gap-3">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
          <Activity className="h-6 w-6" />
        </span>
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-xl font-extrabold text-slate-800">حالة الأنظمة</h1>
            {overall && (
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold",
                  overall.color
                )}
              >
                <span className={cn("h-1.5 w-1.5 animate-pulse rounded-full", overall.dot)} />
                {overall.label}
              </span>
            )}
            {checks.length > 0 && (
              <span className="rounded-full bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-500 ring-1 ring-slate-100">
                {okCount} من {checks.length} تعمل
              </span>
            )}
          </div>
          <p className="mt-0.5 text-xs text-slate-400">
            {meta
              ? `آخر فحص ${timeAgo(meta.checked_at)} · السيرفر: ${meta.server}`
              : "جارٍ الفحص..."}
          </p>
        </div>
      </div>

      <button
        onClick={onRefresh}
        disabled={refreshing}
        className="flex cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-l from-indigo-600 to-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-300/50 transition hover:brightness-110 active:scale-95 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {refreshing ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
        فحص الآن
      </button>
    </div>
  );
}