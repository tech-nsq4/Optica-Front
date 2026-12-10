import { cn } from "@/shared/lib/utils";
import type { UsageData } from "@/super-admin/services/subscribers.service";

const SHADOW = "rgba(53, 55, 81, 0.06) 0px 6px 24px 0px";

interface Props {
  usage: UsageData;
  loading?: boolean;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024)             return `${bytes} B`;
  if (bytes < 1024 * 1024)      return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 ** 3)        return `${(bytes / 1024 ** 2).toFixed(1)} MB`;
  return `${(bytes / 1024 ** 3).toFixed(2)} GB`;
}

function SkeletonBar() {
  return (
    <div className="space-y-1.5">
      <div className="flex justify-between">
        <div className="h-3 w-16 rounded bg-slate-100 animate-pulse" />
        <div className="h-3 w-20 rounded bg-slate-100 animate-pulse" />
      </div>
      <div className="h-2 w-full rounded-full bg-slate-100 animate-pulse" />
    </div>
  );
}

export function UsageCard({ usage, loading = false }: Props) {
  if (loading) {
    return (
      <div className="card p-5 space-y-4" style={{ boxShadow: SHADOW }}>
        <div className="flex items-center justify-between mb-4">
          <div className="h-5 w-24 rounded-full bg-slate-100 animate-pulse" />
          <div className="h-4 w-32 rounded bg-slate-100 animate-pulse" />
        </div>
        {[1, 2, 3, 4].map(i => <SkeletonBar key={i} />)}
      </div>
    );
  }

  const bars: { label: string; used: number; total: number; usedLabel?: string; totalLabel?: string }[] = [
    {
      label:      "الفروع",
      used:       usage.branches.used,
      total:      usage.branches.limit,
    },
    {
      label:      "المستخدمون",
      used:       usage.users.used,
      total:      usage.users.limit,
    },
    {
      label:      "الرسائل",
      used:       usage.sms.used,
      total:      usage.sms.limit,
    },
    {
      label:      "التخزين",
      used:       usage.storage.used_bytes,
      total:      usage.storage.limit_bytes ?? 0,
      usedLabel:  formatBytes(usage.storage.used_bytes),
      totalLabel: usage.storage.limit_bytes
        ? formatBytes(usage.storage.limit_bytes)
        : "∞",
    },
  ];

  return (
    <div className="card p-5" style={{ boxShadow: SHADOW }}>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-600">
            <span className="h-1.5 w-1.5 rounded-full bg-indigo-400" />
            {usage.plan.name_ar}
          </span>
          {usage.credits_balance > 0 && (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-600">
              رصيد {(usage.credits_balance / 100).toLocaleString("en-US", { minimumFractionDigits: 2 })} ر.س
            </span>
          )}
        </div>
        <h2 className="text-sm font-bold text-slate-700">الاستخدام مقابل الباقة</h2>
      </div>

      {/* Bars */}
      <div className="space-y-4">
        {bars.map((v) => {
          const unlimited = v.total === 0;
          const pct       = unlimited ? 0 : Math.min(100, Math.round((v.used / v.total) * 100));
          const warn      = !unlimited && pct >= 80;

          return (
            <div key={v.label}>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-semibold text-slate-700">
                  {v.usedLabel ?? v.used}
                  {" / "}
                  {unlimited ? "∞" : (v.totalLabel ?? v.total)}
                </span>
                <span className="text-xs text-slate-500">{v.label}</span>
              </div>
              <div className="h-2 w-full rounded-full bg-slate-100">
                {!unlimited && (
                  <div
                    className={cn(
                      "h-2 rounded-full transition-all",
                      warn ? "bg-orange-400" : "bg-indigo-500"
                    )}
                    style={{ width: `${pct}%` }}
                  />
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Footer stats */}
      <div className="mt-4 pt-4 border-t border-slate-100 space-y-1">
        <div className="flex items-center justify-between text-sm">
          <span className="font-semibold text-slate-700">
            {usage.invoices_this_month.toLocaleString()}
          </span>
          <span className="text-slate-500">فواتير هذا الشهر</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="font-semibold text-slate-700">
            {(usage.shop_sales_this_month / 100).toLocaleString("en-US", {
              minimumFractionDigits: 2,
            })}{" "}
            ر.س
          </span>
          <span className="text-slate-500">مبيعات المحل (للإحصاء فقط)</span>
        </div>
      </div>
    </div>
  );
}
