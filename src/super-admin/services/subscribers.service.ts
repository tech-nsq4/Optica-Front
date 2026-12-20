import { api } from "@/shared/services/api";

const BASE_URL = (import.meta.env.VITE_API_URL as string) ?? "/";

// ─── Shared Types ─────────────────────────────────────────────────────────────

export interface SubscriberPlan {
  id: number;
  name: string;
  name_ar: string;
  slug: string;
  price: number;
  pricing: string;
}

export interface SubscriberBranch {
  id: number;
  code: string;
  name: string;
  city: string;
  phone: string;
  zatca_status: string;
  is_active: boolean;
}

export interface Subscriber {
  id: number;
  name: string;
  name_en: string;
  slug: string;
  city: string;
  city_id: number | null;
  area_id: number | null;
  vat_number: string | null;
  cr_number: string | null;
  owner: { name: string; phone: string; email: string };
  status: "trial" | "active" | "overdue" | "suspended" | "cancelled";
  trial_ends_at: string | null;
  trial_days_remaining: number | null;
  past_due_days: number | null;
  suspended_at: string | null;
  suspend_reason: string | null;
  plan: SubscriberPlan;
  subscription: {
    id: number;
    status: string;
    monthly_amount: number;
    branch_count: number;
    discount_pct: number;
    billing_period: string;
    start_mode: string;
    starts_at: string;
    renews_at: string | null;
    trial_ends_at: string | null;
  };
  branches_count: number;
  users_count: number;
  invoices_this_month: number;
  zatca: { linked_branches: number; total_branches: number };
  branches: SubscriberBranch[];
  last_activity_at: string;
  created_at: string;
  updated_at: string;
}

export interface SubscribersListResponse {
  message: string;
  data: { subscribers: Subscriber[] };
  meta: {
    current_page: number;
    per_page: number;
    total: number;
    last_page: number;
    status_counts: {
      all: number;
      active: number;
      trial: number;
      overdue: number;
      suspended: number;
    };
  };
}

export interface SubscriberResponse {
  message: string;
  data: { subscriber: Subscriber };
}

export interface SubscribersParams {
  q?: string;
  status?: string;
  plan?: string;
  per_page?: number;
  page?: number;
}

// ─── Usage ────────────────────────────────────────────────────────────────────

export interface UsageData {
  plan: { id: number; name: string; name_ar: string; slug: string };
  branches: { used: number; limit: number };
  users: { used: number; limit: number };
  sms: { used: number; limit: number };
  storage: { used_bytes: number; limit_bytes: number | null };
  invoices_this_month: number;
  shop_sales_this_month: number;
  credits_balance: number;
}

export interface UsageResponse {
  message: string;
  data: { usage: UsageData };
}

// ─── Audit Logs ───────────────────────────────────────────────────────────────

export interface AuditLog {
  id: number;
  event: string;
  description: string;
  admin_name: string | null;
  created_at: string;
}

export interface AuditLogsResponse {
  message: string;
  data: { audit_logs: AuditLog[] };
  meta: {
    current_page: number;
    per_page: number;
    total: number;
    last_page: number;
  };
}

// ─── Credits ──────────────────────────────────────────────────────────────────

export interface CreditRecord {
  id: number;
  subscriber_id: number;
  amount: number;
  reason: string;
  created_by_admin: { id: number; name: string };
  created_at: string;
}

export interface CreditResponse {
  message: string;
  data: { credit: CreditRecord };
}

// ─── Owner Reset ──────────────────────────────────────────────────────────────

export interface OwnerResetResponse {
  message: string;
  data: {
    sent: boolean;
    expires_at: string;
    owner: { id: number; name: string; phone: string };
  };
}

// ─── Impersonate ──────────────────────────────────────────────────────────────

export interface ImpersonateResponse {
  message: string;
  data: {
    token: string;
    token_type: string;
    mode: string;
    expires_at: string;
    user: {
      id: number;
      name: string;
      phone: string;
      email: string;
      title: string;
      employee_no: string | null;
      all_branches: boolean;
      default_branch_id: number;
      must_change_password: boolean;
      is_active: boolean;
      last_login_at: string | null;
      created_at: string;
      updated_at: string;
    };
    subscriber: { id: number; name: string; slug: string };
  };
}

// ─── Service ──────────────────────────────────────────────────────────────────

export const subscribersService = {
  // ── Existing ────────────────────────────────────────────────────────────────

  list: (params?: SubscribersParams) => {
    const qs = new URLSearchParams();
    if (params?.q)        qs.set("q", params.q);
    if (params?.status)   qs.set("status", params.status);
    if (params?.plan)     qs.set("plan", params.plan);
    if (params?.per_page) qs.set("per_page", String(params.per_page));
    if (params?.page)     qs.set("page", String(params.page));
    return api.get<SubscribersListResponse>(`admin/subscribers?${qs.toString()}`);
  },

  get: (id: number) =>
    api.get<SubscriberResponse>(`admin/subscribers/${id}`),

  create: (body: Record<string, unknown>) =>
    api.post<SubscriberResponse>("admin/subscribers", body),

  update: (id: number, body: Record<string, unknown>) =>
    api.put<SubscriberResponse>(`admin/subscribers/${id}`, body),

  updateStatus: (id: number, body: { status: string; reason?: string }) =>
    api.post<SubscriberResponse>(`admin/subscribers/${id}/status`, body),

  delete: (id: number) =>
    api.delete<{ message: string }>(`admin/subscribers/${id}`),

  // ── New ─────────────────────────────────────────────────────────────────────

  getUsage: (id: number) =>
    api.get<UsageResponse>(`admin/subscribers/${id}/usage`),

  getAuditLogs: (id: number, params?: { per_page?: number; page?: number }) => {
    const qs = new URLSearchParams();
    if (params?.per_page) qs.set("per_page", String(params.per_page));
    if (params?.page)     qs.set("page", String(params.page));
    return api.get<AuditLogsResponse>(
      `admin/subscribers/${id}/audit-logs?${qs.toString()}`
    );
  },

  addCredit: (id: number, body: { amount: number; reason: string }) =>
    api.post<CreditResponse>(`admin/subscribers/${id}/credits`, body),

  ownerReset: (id: number) =>
    api.post<OwnerResetResponse>(`admin/subscribers/${id}/owner-reset`, {}),

  impersonate: (id: number, mode: "read" | "full", reason?: string) =>
    api.post<ImpersonateResponse>(`admin/subscribers/${id}/impersonate`, { mode, ...(reason ? { reason } : {}) }),

  changePlan: (
    id: number,
    body: { plan_id: number; branch_count?: number; effective?: "now" | "next_cycle" }
  ) => api.post<SubscriberResponse>(`admin/subscribers/${id}/plan`, body),

  /** Returns the export URL — open with window.open() rather than fetching. */
  exportCsv: () => `${BASE_URL}admin/subscribers/export`,
};
