import { Building2, Users, MessageSquare, HardDrive, Receipt, ShoppingBag, Gauge, type LucideIcon } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import type { UsageData } from "@/super-admin/services/subscribers.service";
import { formatSAR } from "@/shared/lib/format";
import { Card, CardHeader } from "./ui";

interface Props {
  usage?: UsageData;
  loading?: boolean;
  error?: boolean;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024)        return `${bytes} B`;
  if (bytes < 1024 ** 2)   return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 ** 3)   return `${(bytes / 1024 ** 2).toFixed(1)} MB`;
  return `${(bytes / 1024 ** 3).toFixed(2)} GB`;
}

const n = (v: number) => v.toLocaleString("en-US");

interface Meter { label: string; icon: LucideIcon; used: number; limit: number | null; usedLabel: string; limitLabel: string }

export function UsageCard({ usage, loading, error }: Props) {
  if (loading) {
    return (
      <Card className="p-5">
        <CardHeader icon={Gauge} title="الاستخدام مقابل الباقة" />
        <div className="space-y-5">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="space-y-2">
              <div className="flex justify-between">
                <div className="h-3 w-16 animate-pulse rounded bg-slate-100" />
                <div className="h-3 w-20 animate-pulse rounded bg-slate-100" />
              </div>
              <div className="h-2 w-full animate-pulse rounded-full bg-slate-100" />
            </div>
          ))}
        </div>
      </Card>
    );
  }

  if (error || !usage) {
    return (
      <Card className="p-5">
        <CardHeader icon={Gauge} title="الاستخدام مقابل الباقة" />
        <p className="py-10 text-center text-sm text-red-500">تعذّر تحميل بيانات الاستخدام</p>
      </Card>
    );
  }

  const meters: Meter[] = [
    { label: "الفروع",     icon: Building2,     used: usage.branches.used, limit: usage.branches.limit, usedLabel: n(usage.branches.used), limitLabel: n(usage.branches.limit) },
    { label: "المستخدمون", icon: Users,         used: usage.users.used,    limit: usage.users.limit,    usedLabel: n(usage.users.used),    limitLabel: n(usage.users.limit) },
    { label: "الرسائل",    icon: MessageSquare, used: usage.sms.used,      limit: usage.sms.limit,      usedLabel: n(usage.sms.used),      limitLabel: n(usage.sms.limit) },
    {
      label: "التخزين", icon: HardDrive,
      used: usage.storage.used_bytes, limit: usage.storage.limit_bytes,
      usedLabel: formatBytes(usage.storage.used_bytes),
      limitLabel: usage.storage.limit_bytes ? formatBytes(usage.storage.limit_bytes) : "∞",
    },
  ];

  return (
    <Card className="p-5">
      <CardHeader
        icon={Gauge}
        title="الاستخدام مقابل الباقة"
        action={
          <div className="flex items-center gap-2">
            {usage.credits_balance > 0 && (
              <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-600">
                رصيد {formatSAR(usage.credits_balance)}
              </span>
            )}
            <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-bold text-indigo-600">
              {usage.plan.name_ar}
            </span>
          </div>
        }
      />

      <div className="space-y-5">
        {meters.map(m => {
          const Icon = m.icon;
          const unlimited = !m.limit;
          const pct = unlimited ? 0 : Math.min(100, Math.round((m.used / (m.limit as number)) * 100));
          const bar = pct >= 90 ? "bg-red-500" : pct >= 80 ? "bg-orange-400" : "bg-indigo-500";
          return (
            <div key={m.label}>
              <div className="mb-2 flex items-center justify-between">
                <span className="flex items-center gap-2 text-xs font-semibold text-slate-600">
                  <Icon className="h-4 w-4 text-slate-400" />
                  {m.label}
                </span>
                <span className="flex items-center gap-2 text-xs">
                  <span className="font-bold text-slate-800">
                    {m.usedLabel}<span className="font-medium text-slate-400"> / {unlimited ? "∞" : m.limitLabel}</span>
                  </span>
                  {!unlimited && (
                    <span className={cn("w-9 text-left font-bold", pct >= 80 ? "text-orange-500" : "text-slate-400")}>{pct}%</span>
                  )}
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                {!unlimited && <div className={cn("h-full rounded-full transition-all", bar)} style={{ width: `${pct}%` }} />}
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4">
        <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-indigo-500 shadow-sm"><Receipt className="h-4 w-4" /></span>
          <div>
            <p className="text-[11px] text-slate-400">فواتير هذا الشهر</p>
            <p className="text-base font-extrabold text-slate-800">{n(usage.invoices_this_month)}</p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-emerald-500 shadow-sm"><ShoppingBag className="h-4 w-4" /></span>
          <div>
            <p className="text-[11px] text-slate-400">مبيعات المحل (إحصاء)</p>
            <p className="text-base font-extrabold text-slate-800">{formatSAR(usage.shop_sales_this_month)}</p>
          </div>
        </div>
      </div>
    </Card>
  );
}