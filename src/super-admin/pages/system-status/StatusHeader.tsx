import { RefreshCw, Loader2 } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import type { HealthMeta } from "@/super-admin/services/health.service";
import { statusConfig, timeAgo } from "./statusData";

const SHADOW = "rgba(53, 55, 81, 0.06) 0px 6px 24px 0px";

interface Props {
  meta?: HealthMeta;
  onRefresh: () => void;
  refreshing?: boolean;
}

export function StatusHeader({ meta, onRefresh, refreshing }: Props) {
  const overall = meta ? statusConfig(meta.overall_status) : null;

  return (
    <div
      className="flex items-start justify-between rounded-2xl bg-white px-5 py-4"
      dir="ltr"
      style={{ boxShadow: SHADOW }}
    >
      {/* يسار — زر الفحص */}
      <button
        onClick={onRefresh}
        disabled={refreshing}
        className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 transition cursor-pointer hover:bg-slate-50 active:scale-95 disabled:opacity-50"
      >
        {refreshing ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <RefreshCw className="h-4 w-4" />
        )}
        فحص الآن
      </button>

      {/* يمين — عنوان + حالة عامة */}
      <div className="text-right">
        <div className="flex items-center justify-end gap-3">
          {overall && (
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold",
                overall.color
              )}
            >
              <span className={cn("h-2 w-2 animate-pulse rounded-full", overall.dot)} />
              {overall.label}
            </span>
          )}
          <h1 className="text-2xl font-bold text-slate-800">حالة الأنظمة</h1>
        </div>
        <p className="mt-0.5 text-xs text-slate-400">
          {meta
            ? `آخر فحص ${timeAgo(meta.checked_at)} · السيرفر: ${meta.server}`
            : "جارٍ الفحص..."}
        </p>
      </div>
    </div>
  );
}
