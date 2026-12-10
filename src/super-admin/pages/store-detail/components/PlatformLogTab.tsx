import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useAuditLogs } from "@/super-admin/hooks/useSubscribers";

const SHADOW = "rgba(53, 55, 81, 0.06) 0px 6px 24px 0px";

interface Props {
  subscriberId: number;
}

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60_000);
  if (mins < 1)  return "الآن";
  if (mins < 60) return `قبل ${mins} دقيقة`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24)  return `قبل ${hrs} ساعة`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `قبل ${days} أيام`;
  return new Date(iso).toLocaleDateString("ar-SA", { year: "numeric", month: "long", day: "numeric" });
}

function SkeletonRow() {
  return (
    <li className="py-3.5 space-y-1.5">
      <div className="h-4 w-3/4 rounded bg-slate-100 animate-pulse" />
      <div className="h-3 w-1/3 rounded bg-slate-100 animate-pulse" />
    </li>
  );
}

export function PlatformLogTab({ subscriberId }: Props) {
  const [page, setPage] = useState(1);

  const { data, isLoading, isError } = useAuditLogs(subscriberId, {
    per_page: 25,
    page,
  });

  const logs     = data?.data.audit_logs ?? [];
  const lastPage = data?.meta.last_page ?? 1;

  return (
    <div className="card p-5" style={{ boxShadow: SHADOW }}>
      {isError && (
        <p className="text-center py-6 text-sm text-red-500">تعذّر تحميل السجل</p>
      )}

      <ul className="divide-y divide-slate-100">
        {isLoading
          ? [1, 2, 3, 4, 5].map(i => <SkeletonRow key={i} />)
          : logs.length === 0
          ? (
            <li className="py-10 text-center text-sm text-slate-400">لا توجد سجلات</li>
          )
          : logs.map((l) => (
            <li key={l.id} className="py-3.5 text-right">
              <p className="text-sm font-bold text-slate-800">{l.description || l.event}</p>
              <p className="text-xs text-slate-400 mt-0.5">
                {timeAgo(l.created_at)}
                {l.admin_name ? ` · ${l.admin_name}` : ""}
              </p>
            </li>
          ))
        }
      </ul>

      {lastPage > 1 && (
        <div className="flex items-center justify-between pt-4 border-t border-slate-100 mt-2">
          <button
            disabled={page >= lastPage}
            onClick={() => setPage(p => p + 1)}
            className="flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-700 disabled:opacity-30 disabled:cursor-not-allowed transition cursor-pointer"
          >
            <ChevronRight className="h-4 w-4" />
            السابق
          </button>
          <span className="text-xs text-slate-400">
            صفحة {page} من {lastPage}
          </span>
          <button
            disabled={page <= 1}
            onClick={() => setPage(p => p - 1)}
            className="flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-700 disabled:opacity-30 disabled:cursor-not-allowed transition cursor-pointer"
          >
            التالي
            <ChevronLeft className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
