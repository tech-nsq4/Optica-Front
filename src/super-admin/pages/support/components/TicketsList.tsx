import { Search, Inbox } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import type { SupportTicket, TicketCounts } from "@/super-admin/services/support.service";
import { statusLabel, statusColor, priorityLabel, priorityColor, timeAgo } from "./supportData";

const SHADOW = "rgba(53, 55, 81, 0.06) 0px 6px 24px 0px";
const HIDE_SCROLL = "[&::-webkit-scrollbar]:hidden [scrollbar-width:none]";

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

function initials(name: string) {
  return name.split(" ").map((w) => w[0]).join("").slice(0, 2);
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
    { key: "open",         label: "المفتوحة",      count: counts?.open },
    { key: "waiting_shop", label: "بانتظار المحل", count: counts?.waiting_shop },
    { key: "closed",       label: "المغلقة",       count: counts?.closed },
  ];

  return (
    <div
      dir="rtl"
      className="flex h-[calc(100vh-240px)] min-h-[460px] flex-col overflow-hidden rounded-2xl bg-white ring-1 ring-slate-100"
      style={{ boxShadow: SHADOW }}
    >
      {/* Search */}
      <div className="p-3 pb-2">
        <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 transition focus-within:border-indigo-300 focus-within:bg-white">
          <Search className="h-4 w-4 shrink-0 text-slate-400" />
          <input
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="بحث في التذاكر..."
            className="w-full bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400"
          />
        </div>
      </div>

      {/* Tabs */}
      <div className="px-3 pb-3">
        <div className="flex gap-1 rounded-xl bg-slate-50 p-1 ring-1 ring-slate-100">
          {tabs.map((t) => (
            <button
              key={t.key}
              onClick={() => onTabChange(t.key)}
              className={cn(
                "flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-lg py-1.5 text-[11px] font-semibold transition",
                tab === t.key
                  ? "bg-white text-indigo-600 shadow-sm ring-1 ring-slate-100"
                  : "text-slate-500 hover:text-slate-700"
              )}
            >
              {t.label}
              {t.count !== undefined && (
                <span
                  className={cn(
                    "rounded-full px-1.5 text-[10px]",
                    tab === t.key ? "bg-indigo-50 text-indigo-600" : "bg-slate-200/70 text-slate-500"
                  )}
                >
                  {t.count}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* List */}
      <ul className={cn("flex-1 space-y-1 overflow-y-auto px-2 pb-2", HIDE_SCROLL)}>
        {loading && (
          <li className="space-y-2 p-2">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="h-16 animate-pulse rounded-xl bg-slate-50" />
            ))}
          </li>
        )}

        {!loading && tickets.length === 0 && (
          <li className="flex flex-col items-center justify-center gap-3 py-16">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-slate-50 text-slate-300 ring-8 ring-slate-50/60">
              <Inbox className="h-7 w-7" />
            </span>
            <p className="text-xs text-slate-400">لا توجد تذاكر</p>
          </li>
        )}

        {!loading &&
          tickets.map((ticket) => {
            const active = activeId === ticket.id;
            return (
              <li
                key={ticket.id}
                onClick={() => onSelect(ticket)}
                className={cn(
                  "flex cursor-pointer items-start gap-3 rounded-xl px-3 py-3 transition",
                  active ? "bg-indigo-50/70 ring-1 ring-inset ring-indigo-100" : "hover:bg-slate-50"
                )}
              >
                <span
                  className={cn(
                    "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-xs font-bold",
                    active ? "bg-indigo-600 text-white" : "bg-indigo-50 text-indigo-600"
                  )}
                >
                  {initials(ticket.subscriber_name)}
                </span>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-sm font-bold text-slate-800">{ticket.subject}</p>
                    <span className="shrink-0 text-[10px] text-slate-400">
                      {timeAgo(ticket.last_reply_at ?? ticket.updated_at ?? ticket.created_at)}
                    </span>
                  </div>

                  <p className="mt-0.5 truncate text-[11px] text-slate-400">
                    #{ticket.id} · {ticket.subscriber_name}
                    {ticket.assignee_name ? ` · ${ticket.assignee_name}` : ""}
                  </p>

                  <div className="mt-2 flex items-center gap-1.5">
                    <span
                      className={cn(
                        "rounded-full px-2 py-0.5 text-[10px] font-semibold",
                        statusColor(ticket)
                      )}
                    >
                      {statusLabel(ticket)}
                    </span>
                    <span
                      className={cn(
                        "rounded-full px-2 py-0.5 text-[10px] font-semibold",
                        priorityColor(ticket)
                      )}
                    >
                      {priorityLabel(ticket)}
                    </span>
                    {ticket.replies_count > 0 && (
                      <span className="ms-auto text-[10px] text-slate-400">
                        {ticket.replies_count} ردود
                      </span>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
      </ul>
    </div>
  );
}