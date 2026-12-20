import { Inbox, ChevronRight, ChevronLeft } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import type { SupportTicket } from "@/super-admin/services/support.service";
import {
  statusLabel,
  statusColor,
  priorityLabel,
  priorityColor,
  timeAgo,
} from "./supportData";

const SHADOW = "rgba(53, 55, 81, 0.06) 0px 6px 24px 0px";
const HEADERS = ["التذكرة", "المحل", "الأولوية", "المسؤول", "آخر تحديث", "الحالة"];

interface Props {
  tickets: SupportTicket[];
  loading?: boolean;
  meta?: { current_page: number; last_page: number; total: number; per_page: number };
  page: number;
  onPageChange: (p: number) => void;
  onSelect: (t: SupportTicket) => void;
}

function Badge({ className, children }: { className: string; children: React.ReactNode }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold",
        className
      )}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" />
      {children}
    </span>
  );
}

export function TicketsTable({ tickets, loading, meta, page, onPageChange, onSelect }: Props) {
  return (
    <div
      dir="rtl"
      className="overflow-hidden rounded-2xl bg-white ring-1 ring-slate-100"
      style={{ boxShadow: SHADOW }}
    >
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="bg-slate-50">
              {HEADERS.map((h) => (
                <th key={h} className="px-5 py-3 text-right text-xs font-semibold text-slate-400">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading &&
              [0, 1, 2, 3].map((i) => (
                <tr key={i}>
                  <td colSpan={HEADERS.length} className="px-5 py-4">
                    <div className="h-5 animate-pulse rounded bg-slate-50" />
                  </td>
                </tr>
              ))}

            {!loading && tickets.length === 0 && (
              <tr>
                <td colSpan={HEADERS.length} className="py-16">
                  <div className="flex flex-col items-center gap-3">
                    <span className="flex h-14 w-14 items-center justify-center rounded-full bg-slate-50 text-slate-300 ring-8 ring-slate-50/60">
                      <Inbox className="h-7 w-7" />
                    </span>
                    <p className="text-xs text-slate-400">لا توجد تذاكر</p>
                  </div>
                </td>
              </tr>
            )}

            {!loading &&
              tickets.map((t) => (
                <tr
                  key={t.id}
                  onClick={() => onSelect(t)}
                  className="group cursor-pointer transition hover:bg-indigo-50/30"
                >
                  <td className="px-5 py-3.5">
                    <p className="text-sm font-bold text-slate-800 transition group-hover:text-indigo-600">
                      {t.subject}
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-400">#{t.id}</p>
                  </td>
                  <td className="px-5 py-3.5 text-sm text-slate-600">{t.subscriber_name}</td>
                  <td className="px-5 py-3.5">
                    <Badge className={priorityColor(t)}>{priorityLabel(t)}</Badge>
                  </td>
                  <td className="px-5 py-3.5 text-sm text-slate-600">{t.assignee_name ?? "—"}</td>
                  <td className="px-5 py-3.5 text-sm text-slate-500">
                    {timeAgo(t.last_reply_at ?? t.updated_at ?? t.created_at)}
                  </td>
                  <td className="px-5 py-3.5">
                    <Badge className={statusColor(t)}>{statusLabel(t)}</Badge>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      {meta && meta.last_page > 1 && (
        <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3">
          <p className="text-xs text-slate-400">
            إجمالي {meta.total} تذكرة · صفحة {meta.current_page} من {meta.last_page}
          </p>
          <div className="flex items-center gap-2">
            <button
              disabled={page <= 1}
              onClick={() => onPageChange(page - 1)}
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <button
              disabled={page >= meta.last_page}
              onClick={() => onPageChange(page + 1)}
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}