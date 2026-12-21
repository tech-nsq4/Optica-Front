import { api } from "@/shared/services/api";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface FollowUp {
  id: number;
  status: "open" | "closed";
  status_label: string;
  reason: string | null;
  reason_label: string | null;
  note: string | null;
  branch_id: number;
  branch: {
    id: number;
    code: string;
    name: string;
  };
  customer_id: number;
  customer: {
    id: number;
    name: string;
    phone: string;
  };
  prescription_id: number;
  prescription: {
    id: number;
    type: "distance" | "reading" | "both";
    type_label: string;
    status: "draft" | "final";
    od_summary: string;
    os_summary: string;
    pd_far: number;
    examined_at: string;
    examiner: {
      id: number;
      name: string;
      title: string;
    };
  };
  has_hold: boolean;
  sale_hold_id: number | null;
  invoice_id: number | null;
  invoice: unknown | null;
  closed_by: {
    id: number;
    name: string;
  } | null;
  closed_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface FollowUpKPIs {
  open: number;
  open_with_hold: number;
  sold_today: number;
  sold_today_total: number;
  closed_month: number;
}

export interface FollowUpsListResponse {
  message: string;
  data: {
    follow_ups: FollowUp[];
    kpis: FollowUpKPIs;
  };
  meta: {
    current_page: number;
    per_page: number;
    total: number;
    last_page: number;
  };
}

export interface SaleHold {
  id: number;
  branch_id: number;
  prescription_id: number;
  label: string;
  payload: {
    customer_id: number;
    prescription_id: number;
    branch_id: number;
    lines: unknown[];
    exam: {
      id: number;
      type: string;
      od_summary: string;
      os_summary: string;
      pd_far: string;
      examiner: string;
      examined_at: string;
    };
  };
  created_at: string;
  updated_at: string;
}

export interface StartSaleResponse {
  message: string;
  data: {
    follow_up: FollowUp;
    hold: SaleHold;
    resumed: boolean;
  };
}

export interface CloseFollowUpResponse {
  message: string;
  data: {
    follow_up: FollowUp;
  };
}

export interface CloseFollowUpPayload {
  reason: "later" | "not_interested" | "other";
  note?: string;
}

export interface ListParams {
  status?: "open" | "closed";
  branch_id?: number;
  q?: string;
  page?: number;
  per_page?: number;
}

// ─── Service ──────────────────────────────────────────────────────────────────

export const followupsService = {
  list: (params?: ListParams) => {
    const qs = new URLSearchParams();
    if (params?.status)    qs.set("status",    params.status);
    if (params?.branch_id) qs.set("branch_id", String(params.branch_id));
    if (params?.q)         qs.set("q",         params.q);
    if (params?.page)      qs.set("page",      String(params.page));
    if (params?.per_page)  qs.set("per_page",  String(params.per_page));
    return api.get<FollowUpsListResponse>(`subscriber/follow-ups?${qs}`);
  },

  startSale: (followUpId: number) =>
    api.post<StartSaleResponse>(`subscriber/follow-ups/${followUpId}/start-sale`, {}),

  close: (followUpId: number, payload: CloseFollowUpPayload) =>
    api.post<CloseFollowUpResponse>(`subscriber/follow-ups/${followUpId}/close`, payload),
};
