import { api } from "@/shared/services/api";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface DashboardGreeting {
  date: string;
  date_label: string;
  user_name: string;
  subscriber_name: string;
  branch_name: string;
  sales_today_count: number;
}

export interface SalesToday {
  amount: number;
  currency: string;
  change_percent: number | null;
  comparison_label: string;
  same_day_last_week_amount: number;
}

export interface OrdersKpi {
  open: number;
  ready: number;
  late: number;
}

export interface AppointmentsKpi {
  total: number;
  booked: number;
  done: number;
  noshow: number;
}

export interface ZatcaKpi {
  pending: number;
  failed: number;
}

export interface DashboardKpis {
  sales_today: SalesToday;
  orders: OrdersKpi;
  appointments_today: AppointmentsKpi;
  zatca: ZatcaKpi;
}

export interface SalesPoint {
  date: string;
  total: number;
}

export interface ReadyOrder {
  id: number | string;
  customer_name: string;
  remaining_amount: number;
  status: string;
  branch_name?: string;
}

export interface DashboardBranch {
  id: number;
  name: string;
  total_30d: number;
}

export interface DashboardAppointment {
  id: number;
  customer_name: string;
  time: string;
  type: string;
  doctor_name?: string;
  status: string;
}

export interface DashboardAlert {
  id: number | string;
  title: string;
  sub: string;
  type: string;
  badge?: string;
}

export interface DashboardData {
  greeting: DashboardGreeting;
  kpis: DashboardKpis;
  sales_series: SalesPoint[];
  ready_orders: ReadyOrder[];
  branches: DashboardBranch[];
  appointments_today: DashboardAppointment[];
  alerts: DashboardAlert[];
}

export interface DashboardResponse {
  message: string;
  data: DashboardData;
}

export interface SalesSeriesResponse {
  message: string;
  data: {
    days: number;
    branch: number | null;
    series: SalesPoint[];
  };
}

// ─── Service ──────────────────────────────────────────────────────────────────

export const adminDashboardService = {
  get: (branchId?: number) => {
    const params = new URLSearchParams();
    if (branchId) params.set("branch_id", String(branchId));
    const query = params.toString();
    return api.get<DashboardResponse>(`subscriber/dashboard${query ? "?" + query : ""}`);
  },

  getSales: (days: number, branchId?: number) => {
    const qs = new URLSearchParams({ days: String(days) });
    if (branchId) qs.set("branch_id", String(branchId));
    return api.get<SalesSeriesResponse>(`subscriber/dashboard/sales?${qs}`);
  },
};
