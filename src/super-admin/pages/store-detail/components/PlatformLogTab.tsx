import { useState } from "react";
import { ChevronLeft, ChevronRight, History, Trash2, Ban, LogIn, Layers, Wallet, KeyRound, type LucideIcon } from "lucide-react";
import { useAuditLogs } from "@/super-admin/hooks/useSubscribers";
import { timeAgo, formatDateTime } from "@/shared/lib/format";
import { Card, CardHeader } from "./ui";

function eventMeta(event?: string): { icon: LucideIcon; tint: string } {
  const e = (event ?? "").toLowerCase();
  if (/delete|remove/.test(e))                   return { icon: Trash2,   tint: "bg-red-50 text-red-500" };
  if (/suspend|cancel/.test(e))                  return { icon: Ban,      tint: "bg-amber-50 text-amber-600" };
  if (/impersonat|login/.test(e))                return { icon: LogIn,    tint: "bg-sky-50 text-sky-600" };
  if (/plan|subscription/.test(e))               return { icon: Layers,   tint: "bg-indigo-50 text-indigo-600" };
  if (/credit|payment|invoice|discount/.test(e)) return { icon: Wallet,   tint: "bg-emerald-50 text-emerald-600" };
  if (/reset|password|owner/.test(e))            return { icon: KeyRound, tint: "bg-violet-50 text-violet-600" };
  return { icon: History, tint: "bg-slate-100 text-slate-500" };
}

function SkeletonRow() {
  return (
    <li className="flex items-center gap-3 py-4">
      <div className="h-10 w-10 animate-pulse rounded-xl bg-slate-100" />
      <div className="flex-1 space-y-2">
        <div className="h-3.5 w-2/3 animate-pulse rounded bg-slate-100" />
        <div className="h-3 w-1/4 animate-pulse rounded bg-slate-50" />
      </div>
    </li>
  );
}

export function PlatformLogTab({ subscriberId }: { subscriberId: number }) {
  const [page, setPage] = useState(1);
  const { data, isLoading, isError, isFetching } = useAuditLogs(subscriberId, { per_page: 25, page });

  const logs     = data?.data.audit_logs ?? [];
  const current  = Number(data?.meta.current_page) || page;
  const lastPage = Number(data?.meta.last_page) || 1;
  const total    = Number(data?.meta.total) || logs.length;

  return (
    <Card className="p-5">
      <CardHeader
        icon={History}
        title="سجل المنصة"
        action={total > 0 ? <span className="text-xs text-slate-400">{total.toLocaleString("en-US")} حدث</span> : undefined}
      />

      {isError && <p className="py-8 text-center text-sm text-red-500">تعذّر تحميل السجل</p>}

      <ul className={`divide-y divide-slate-100 transition-opacity ${isFetching && !isLoading ? "opacity-60" : ""}`}>
        {isLoading ? (
          [1, 2, 3, 4, 5].map(i => <SkeletonRow key={i} />)
        ) : logs.length === 0 && !isError ? (
          <li className="py-14 text-center text-sm text-slate-400">لا توجد سجلات بعد</li>
        ) : (
          logs.map(l => {
            const { icon: Icon, tint } = eventMeta(l.event);
            return (
              <li key={l.id} className="flex items-center gap-3 py-3.5">
                <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${tint}`}>
                  <Icon className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-slate-800">{l.description || l.event}</p>
                  <p className="mt-0.5 text-xs text-slate-400" title={formatDateTime(l.created_at)}>
                    {timeAgo(l.created_at)}
                    {l.admin_name ? ` · ${l.admin_name}` : ""}
                  </p>
                </div>
              </li>
            );
          })
        )}
      </ul>

      {lastPage > 1 && (
        <div className="mt-2 flex items-center justify-between border-t border-slate-100 pt-4">
          {/* RTL: السابق على اليمين */}
          <button
            disabled={current <= 1}
            onClick={() => setPage(p => Math.max(1, p - 1))}
            className="flex cursor-pointer items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold text-slate-500 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-30"
          >
            <ChevronRight className="h-4 w-4" />
            السابق
          </button>
          <span className="text-xs text-slate-400">صفحة {current} من {lastPage}</span>
          <button
            disabled={current >= lastPage}
            onClick={() => setPage(p => p + 1)}
            className="flex cursor-pointer items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold text-slate-500 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-30"
          >
            التالي
            <ChevronLeft className="h-4 w-4" />
          </button>
        </div>
      )}
    </Card>
  );
}