import { useState, useEffect, useRef } from "react";
import { Send, X, Loader2, CheckCircle2, UserPlus } from "lucide-react";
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
      <div
        className="card flex items-center justify-center bg-white"
        style={{ boxShadow: SHADOW, height: "calc(100vh - 200px)" }}
      >
        <p className="text-sm text-slate-400">اختر تذكرة من القائمة</p>
      </div>
    );
  }

  if (isLoading || !ticket) {
    return (
      <div
        className="card flex items-center justify-center bg-white"
        style={{ boxShadow: SHADOW, height: "calc(100vh - 200px)" }}
      >
        <Loader2 className="h-6 w-6 animate-spin text-indigo-500" />
      </div>
    );
  }

  const sendReply = () => {
    const body = reply.trim();
    if (!body || replyMutation.isPending) return;
    replyMutation.mutate(
      { id: ticket.id, body },
      { onSuccess: () => setReply("") }
    );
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
  const mine = ticket.assignee_id !== null;

  return (
    <div
      className="card flex flex-col overflow-hidden bg-white"
      style={{ boxShadow: SHADOW, height: "calc(100vh - 200px)" }}
    >
      {/* Ticket Header */}
      <div className="border-b border-slate-100 px-4 py-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2">
            {!isClosed && (
              <button
                onClick={assignToMe}
                disabled={!admin || assignMutation.isPending || mine}
                title={mine ? `مسندة إلى ${ticket.assignee_name}` : "تعيين التذكرة لنفسي"}
                className={cn(
                  "flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold transition",
                  mine
                    ? "bg-indigo-50 text-indigo-600"
                    : "bg-slate-100 text-slate-500 hover:bg-indigo-50 hover:text-indigo-600 cursor-pointer"
                )}
              >
                <UserPlus className="h-3 w-3" />
                {mine ? ticket.assignee_name : "تعيين لي"}
              </button>
            )}
            {isClosed && (
              <span className="flex items-center gap-1 rounded-lg bg-emerald-50 px-2 py-1 text-[11px] font-semibold text-emerald-600">
                <CheckCircle2 className="h-3 w-3" />
                مغلقة
              </span>
            )}
          </div>

          <div className="text-left min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-400">#{ticket.id}</span>
              <h2 className="truncate text-sm font-bold text-slate-800">
                {ticket.subject}
              </h2>
            </div>
            <p className="mt-0.5 text-xs text-slate-400">
              {ticket.subscriber_name}
            </p>
            <div className="mt-1 flex justify-end gap-1.5">
              <span
                className={cn(
                  "text-[10px] font-semibold rounded-full px-2 py-0.5",
                  statusColor(ticket)
                )}
              >
                {statusLabel(ticket)}
              </span>
              <span
                className={cn(
                  "text-[10px] font-semibold rounded-full px-2 py-0.5",
                  priorityColor(ticket)
                )}
              >
                • {priorityLabel(ticket)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div
        className="flex-1 overflow-y-auto p-4 space-y-3
        [&::-webkit-scrollbar]:w-1
        [&::-webkit-scrollbar-thumb]:rounded-full
        [&::-webkit-scrollbar-thumb]:bg-slate-200"
      >
        {(ticket.replies ?? []).map((m) => (
          <div
            key={m.id}
            className={cn("flex flex-col", m.sender_type === "admin" ? "items-start" : "items-end")}
          >
            <div
              className={cn(
                "max-w-xs rounded-2xl px-4 py-2.5 text-sm whitespace-pre-wrap",
                m.sender_type === "admin"
                  ? "bg-indigo-600 text-white rounded-tr-sm"
                  : "bg-slate-100 text-slate-800 rounded-tl-sm"
              )}
            >
              {m.body}
            </div>
            <p className="mt-1 text-[10px] text-slate-400">
              {m.sender_name} · {formatTime(m.created_at)}
            </p>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Reply Box */}
      <div className="border-t border-slate-100 p-3">
        <div className="flex items-end gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 focus-within:border-indigo-300 transition">
          <textarea
            dir="rtl"
            rows={2}
            disabled={isClosed}
            placeholder={isClosed ? "التذكرة مغلقة" : "اكتب ردك..."}
            value={reply}
            onChange={(e) => setReply(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) sendReply();
            }}
            className="flex-1 resize-none bg-transparent text-sm text-slate-700 placeholder:text-slate-300 outline-none disabled:opacity-50"
          />
          <button
            onClick={sendReply}
            disabled={isClosed || !reply.trim() || replyMutation.isPending}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-600 text-white transition cursor-pointer hover:bg-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {replyMutation.isPending ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Send className="h-3.5 w-3.5" />
            )}
          </button>
        </div>

        {/* Actions */}
        <div className="mt-2 flex items-center justify-between">
          <button
            onClick={closeTicket}
            disabled={isClosed || closeMutation.isPending}
            className="flex items-center gap-1.5 text-xs text-slate-400 transition cursor-pointer hover:text-red-500 disabled:opacity-40 disabled:cursor-not-allowed"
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
