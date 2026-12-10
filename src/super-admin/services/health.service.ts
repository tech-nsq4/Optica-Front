import { api } from "@/shared/services/api";

// ─── Types ────────────────────────────────────────────────────────────────────

export type HealthStatus = "ok" | "warn" | "error" | "down";

export type HealthAction = "retry_failed" | "top_up" | "run_now" | string;

export interface HealthCheck {
  key: string;
  label: string;
  status: HealthStatus;
  metric: string | null;
  detail: string;
  actions: HealthAction[];
}

export interface Incident {
  id: number;
  occurred_on: string; // "YYYY-MM-DD"
  severity: "danger" | "warn" | string;
  title: string;
  detail: string;
}

export interface HealthMeta {
  checked_at: string;
  server: string;
  overall_status: HealthStatus;
}

export interface HealthReport {
  meta: HealthMeta;
  checks: HealthCheck[];
  incidents: Incident[];
}

export interface HealthResponse {
  message: string;
  data: HealthReport;
}

// ─── Service ──────────────────────────────────────────────────────────────────

export const healthService = {
  getReport: () => api.get<HealthResponse>("admin/health"),

  runCheck: (checkKey: string) =>
    api.post<{ message: string; data: HealthReport }>(`admin/health/${checkKey}/run`, {}),
};
