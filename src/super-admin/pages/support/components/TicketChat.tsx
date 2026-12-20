import { useState, useEffect, useRef } from "react";
import { Send, X, Loader2, CheckCircle2, UserPlus, MessagesSquare } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { useAppStore } from "@/shared/store/useAppStore";
import { useTicket, useReplyToTicket, useAssignTicket, useCloseTicket } from "@/super-admin/hooks/useSupport";
import {
  priorityLabel,
  priorityColor,
  statusLabel,
  statusColor,
  formatTime,
} from "./supportData";

const SHADOW = "rgba(53, 55, 81, 0.06) 0px 6px 24px 0px";
const HIDE_SCROLL = "[&::-webkit-scrollbar]:hidden [scrollbar-width:none]";
const CARD =
  "flex h-[calc(100vh-240px)] min-h-[460px] flex-col overflow-hidden rounded-2xl bg-white ring-1 ring-slate-100";

interface Props {
  ticketId: number | null;
  onClosed?: (ticketId: number) => void;
}

export function TicketChat({ ticketId, onClosed }: Props) {
  const [reply, setReply] = useState("");
  const admin = useAppStore((s) => s.user);

  const { data, isLoading } = useTicket(ticketId);
  const replyMutation = useReplyToTicket();
  const assignMutation = useAssignTicket();
  const closeMutation = useCloseTicket();

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const ticket = data?.data.ticket;

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [data]);

  if (!ticketId) {
    return (
      <div dir="rtl" className={cn(CARD, "items-center justify-center gap-3")} style={{ boxShadow: SHADOW }}>
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-indigo-50 text-indigo-400 ring-8 ring-indigo-50/50">
          <MessagesSquare className="h-8 w-8" />
        </span>
        <p className="text-sm font-bold text-slate-700">اختر تذكرة من القائمة</p>
        <p className="text-xs text-slate-400">ستظهر المحادثة هنا</p>
      </div>
    );
  }

  if (isLoading || !ticket) {
    return (
      <div dir="rtl" className={cn(CARD, "items-center justify-center")} style={{ boxShadow: SHADOW }}>
        <Loader2 className="h-6 w-6 animate-spin text-indigo-500" />
      </div>
    );
  }

  const sendReply = () => {
    const body = reply.trim();
    if (!body || replyMutation.isPending) return;
    replyMutation.mutate({ id: ticket.id, body }, { onSuccess: () => setReply("") });
  };

  const assignToMe = () => {
    if (!admin) return;
    assignMutation.mutate({ id: ticket.id, assignee_id: admin.id });
  };

  const closeTicket = () => {
    closeMutation.mutate(ticket.id, {
      onSuccess: () => onClosed?.(ticket.id),
    });
  };

  const isClosed = ticket.status === "closed";
  const assigned = ticket.assignee_id !== null;

  return (
    <div dir="rtl" className={CARD} style={{ boxShadow: SHADOW }}>
      {/* Header */}
      <div className="flex items-start justify-between gap-3 border-b border-slate-100 px-5 py-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h2 className="truncate text-sm font-bold text-slate-800">{ticket.subject}</h2>
            <span className="shrink-0 text-xs text-slate-400">#{ticket.id}</span>
          </div>
          <p className="mt-0.5 truncate text-xs text-slate-400">{ticket.subscriber_name}</p>
          <div className="mt-2 flex items-center gap-1.5">
            <span className={cn("rounded-full px-2.5 py-0.5 text-[10px] font-semibold", statusColor(ticket))}>
              {statusLabel(ticket)}
            </span>
            <span className={cn("rounded-full px-2.5 py-0.5 text-[10px] font-semibold", priorityColor(ticket))}>
              {priorityLabel(ticket)}
            </span>
          </div>
        </div>

        {isClosed ? (
          <span className="flex shrink-0 items-center gap-1 rounded-full bg-emerald-50 px-3 py-1.5 text-[11px] font-semibold text-emerald-600">
            <CheckCircle2 className="h-3.5 w-3.5" />
            مغلقة
          </span>
        ) : (
          <button
            onClick={assignToMe}
            disabled={!admin || assignMutation.isPending || assigned}
            title={assigned ? `مسندة إلى ${ticket.assignee_name}` : "تعيين التذكرة لنفسي"}
            className={cn(
              "flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold transition",
              assigned
                ? "bg-indigo-50 text-indigo-600"
                : "cursor-pointer bg-slate-100 text-slate-500 hover:bg-indigo-50 hover:text-indigo-600"
            )}
          >
            <UserPlus className="h-3.5 w-3.5" />
            {assigned ? ticket.assignee_name : "تعيين لي"}
          </button>
        )}
      </div>

      {/* Messages */}
      <div className={cn("flex-1 space-y-4 overflow-y-auto bg-slate-50/50 p-5", HIDE_SCROLL)}>
        {(ticket.replies ?? []).map((m) => {
          const fromAdmin = m.sender_type === "admin";
          return (
            <div key={m.id} className={cn("flex flex-col", fromAdmin ? "items-start" : "items-end")}>
              <div
                className={cn(
                  "max-w-[75%] whitespace-pre-wrap rounded-2xl px-4 py-2.5 text-sm leading-relaxed",
                  fromAdmin
                    ? "rounded-tr-sm bg-gradient-to-l from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-200/60"
                    : "rounded-tl-sm bg-white text-slate-700 ring-1 ring-slate-100"
                )}
              >
                {m.body}
              </div>
              <p className="mt-1.5 px-1 text-[10px] text-slate-400">
                {m.sender_name} · {formatTime(m.created_at)}
              </p>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Reply box */}
      <div className="border-t border-slate-100 p-3">
        <div className="flex items-end gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 transition focus-within:border-indigo-300">
          <textarea
            rows={2}
            disabled={isClosed}
            placeholder={isClosed ? "التذكرة مغلقة" : "اكتب ردك..."}
            value={reply}
            onChange={(e) => setReply(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) sendReply();
            }}
            className="flex-1 resize-none bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400 disabled:opacity-50"
          />
          <button
            onClick={sendReply}
            disabled={isClosed || !reply.trim() || replyMutation.isPending}
            className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg bg-gradient-to-l from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-200/60 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none"
          >
            {replyMutation.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4 -scale-x-100" />
            )}
          </button>
        </div>

        <div className="mt-2 flex items-center justify-between px-1">
          <button
            onClick={closeTicket}
            disabled={isClosed || closeMutation.isPending}
            className="flex cursor-pointer items-center gap-1.5 text-xs text-slate-400 transition hover:text-red-500 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {closeMutation.isPending ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <X className="h-3.5 w-3.5" />
            )}
            إغلاق التذكرة
          </button>
          <p className="text-[10px] text-slate-300">Ctrl + Enter للإرسال</p>
        </div>
      </div>
    </div>
  );
}