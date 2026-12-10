import { api } from "@/shared/services/api";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface SupportTicket {
  id: number;
  subject: string;
  status: "open" | "waiting_shop" | "closed";
  priority: "low" | "normal" | "high" | "urgent";
  subscriber_id: number;
  subscriber_name: string;
  assignee_id: number | null;
  assignee_name: string | null;
  created_at: string;
  updated_at: string;
  last_reply_at: string | null;
  replies_count: number;
}

export interface TicketReply {
  id: number;
  ticket_id: number;
  body: string;
  sender_type: "admin" | "shop";
  sender_name: string;
  created_at: string;
}

export interface TicketDetail extends SupportTicket {
  replies: TicketReply[];
}

export interface TicketCounts {
  open: number;
  waiting_shop: number;
  closed: number;
}

export interface ListTicketsResponse {
  message: string;
  data: {
    tickets: SupportTicket[];
    counts: TicketCounts;
  };
  meta: {
    current_page: number;
    per_page: number;
    total: number;
    last_page: number;
  };
}

export interface TicketDetailResponse {
  message: string;
  data: { ticket: TicketDetail };
}

export interface ReplyResponse {
  message: string;
  data: { reply: TicketReply };
}

export interface AssignResponse {
  message: string;
  data: { ticket: SupportTicket };
}

export interface TicketsParams {
  status?: "open" | "waiting_shop" | "closed" | "";
  priority?: "low" | "normal" | "high" | "urgent" | "";
  q?: string;
  assignee_id?: number | "";
  per_page?: number;
  page?: number;
}

// ─── Service ──────────────────────────────────────────────────────────────────

export const supportService = {
  listTickets: (params?: TicketsParams) => {
    const qs = new URLSearchParams();
    if (params?.status    !== undefined && params.status    !== "") qs.set("status",      params.status);
    if (params?.priority  !== undefined && params.priority  !== "") qs.set("priority",    params.priority);
    if (params?.q         !== undefined && params.q         !== "") qs.set("q",           params.q);
    if (params?.assignee_id !== undefined && params.assignee_id !== "") qs.set("assignee_id", String(params.assignee_id));
    if (params?.per_page !== undefined) qs.set("per_page", String(params.per_page));
    if (params?.page     !== undefined) qs.set("page",     String(params.page));
    return api.get<ListTicketsResponse>(`admin/support/tickets?${qs.toString()}`);
  },

  getTicket: (id: number) =>
    api.get<TicketDetailResponse>(`admin/support/tickets/${id}`),

  replyToTicket: (id: number, body: string) =>
    api.post<ReplyResponse>(`admin/support/tickets/${id}/replies`, { body }),

  assignTicket: (id: number, assignee_id: number) =>
    api.post<AssignResponse>(`admin/support/tickets/${id}/assign`, { assignee_id }),

  closeTicket: (id: number) =>
    api.post<{ message: string; data: { ticket: SupportTicket } }>(`admin/support/tickets/${id}/close`, {}),
};
