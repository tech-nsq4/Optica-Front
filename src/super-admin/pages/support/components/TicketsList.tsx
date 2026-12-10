import { Search, Inbox } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import type { SupportTicket, TicketCounts } from "@/super-admin/services/support.service";
import { statusLabel, statusColor, priorityLabel, priorityColor, timeAgo } from "./supportData";

const SHADOW = "rgba(53, 55, 81, 0.06) 0px 6px 24px 0px";

export type StatusTab = "open" | "waiting_shop" | "closed";

interface Props {
  tickets: SupportTicket[];
  counts?: TicketCounts;
  loading?: boolean;
  activeId: number | null;
  onSelect: (t: SupportTicket) => void;
  tab: StatusTab;
  onTabChange: (t: StatusTab) => void;
  search: string;
  onSearchChange: (q: string) => void;
}

export function TicketsList({
  tickets,
  counts,
  loading,
  activeId,
  onSelect,
  tab,
  onTabChange,
  search,
  onSearchChange,
}: Props) {
  const tabs: { key: StatusTab; label: string; count?: number }[] = [
    { key: "open",         label: "المفتوحة",  count: counts?.open },
    { key: "waiting_shop", label: "بانتظار المحل", count: counts?.waiting_shop },
    { key: "closed",       label: "المغلقة",  count: counts?.closed },
  ];

  return (
    <div
      className="card flex flex-col overflow-hidden bg-white"
      style={{ boxShadow: SHADOW, height: "calc(100vh - 200px)" }}
    >
      {/* Search */}
      <div className="border-b border-slate-100 p-3">
        <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 focus-within:border-indigo-300 transition">
          <Search className="h-4 w-4 shrink-0 text-slate-400" />
          <input
            dir="rtl"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="بحث في التذاكر..."
            className="w-full bg-transparent text-sm text-slate-700 placeholder:text-slate-300 outline-none"
          />
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-100">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => onTabChange(t.key)}
            className={cn(
              "flex-1 py-2.5 text-xs font-medium transition cursor-pointer",
              tab === t.key
                ? "text-indigo-600 border-b-2 border-indigo-600"
                : "text-slate-500 hover:text-slate-700"
            )}
          >
            {t.label} {t.count !== undefined ? `(${t.count})` : ""}
          </button>
        ))}
      </div>

      {/* List */}
      <ul
        className="flex-1 overflow-y-auto divide-y divide-slate-50
        [&::-webkit-scrollbar]:w-1
        [&::-webkit-scrollbar-thumb]:rounded-full
        [&::-webkit-scrollbar-thumb]:bg-slate-200"
      >
        {loading && (
          <li className="space-y-2 p-4">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-14 animate-pulse rounded-xl bg-slate-50" />
            ))}
          </li>
        )}

        {!loading && tickets.length === 0 && (
          <li className="flex flex-col items-center justify-center gap-2 p-10 text-slate-300">
            <Inbox className="h-8 w-8" />
            <p className="text-xs text-slate-400">لا توجد تذاكر</p>
          </li>
        )}

        {!loading &&
          tickets.map((ticket) => (
            <li
              key={ticket.id}
              onClick={() => onSelect(ticket)}
              className={cn(
                "px-4 py-3 cursor-pointer transition",
                activeId === ticket.id ? "bg-indigo-50" : "hover:bg-slate-50"
              )}
            >
              <div className="flex items-start justify-between gap-2 mb-1">
                <span
                  className={cn(
                    "shrink-0 text-[10px] font-semibold rounded-full px-2 py-0.5",
                    priorityColor(ticket)
                  )}
                >
                  • {priorityLabel(ticket)}
                </span>
                <div className="text-right min-w-0">
                  <p className="truncate text-xs font-bold text-slate-800">
                    {ticket.subject}
                  </p>
                  <p className="text-[11px] text-slate-400 truncate">
                    #{ticket.id} · {ticket.subscriber_name}
                    {ticket.assignee_name ? ` · ${ticket.assignee_name}` : ""}
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-slate-400">
                  {timeAgo(ticket.last_reply_at ?? ticket.updated_at ?? ticket.created_at)}
                  {ticket.replies_count ? ` · ${ticket.replies_count} ردود` : ""}
                </span>
                <span
                  className={cn(
                    "text-[10px] font-semibold rounded-full px-2 py-0.5",
                    statusColor(ticket)
                  )}
                >
                  {statusLabel(ticket)}
                </span>
              </div>
            </li>
          ))}
      </ul>
    </div>
  );
}
