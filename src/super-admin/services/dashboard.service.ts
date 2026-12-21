import { api } from "@/shared/services/api";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface DashboardSummary {
  date: string;
  subscribers_count: number;
  branches_count: number;
  users_count: number;
}

export interface DashboardKpis {
  mrr: {
    amount: number;
    currency: string;
    change_percent: number | null;
    comparison_label: string | null;
  };
  paid_subscribers: {
    count: number;
    trial_count: number;
  };
  subscriber_invoices_this_month: {
    count: number;
    zatca_acceptance_percent: number | null;
  };
  overdue: {
    amount: number;
    subscribers_count: number;
    oldest_days: number | null;
  };
}

export interface MrrSeries {
  month: string;
  label: string;
  amount: number;
}

export interface RecentSubscriber {
  id: number;
  name: string;
  city: string;
  branches_count: number;
  status: "trial" | "active" | "suspended" | "cancelled";
  trial_days_remaining: number | null;
  trial_ends_at: string | null;
  created_at: string;
}

export interface HealthItem {
  key: string;
  label: string;
  status: "ok" | "warn" | "error";
  detail: string;
}

export interface AttentionItem {
  type?: string;
  title?: string;
  sub?: string;
  slug?: string;
  trial_ends_at?: string;
}

export interface DashboardData {
  summary: DashboardSummary;
  kpis: DashboardKpis;
  mrr_series: MrrSeries[];
  attention: AttentionItem[];
  recent_subscribers: RecentSubscriber[];
  health: HealthItem[];
}

export interface DashboardResponse {
  message: string;
  data: DashboardData;
}

// ─── Service ──────────────────────────────────────────────────────────────────

export const dashboardService = {
  get: () => api.get<DashboardResponse>("admin/dashboard"),
};
