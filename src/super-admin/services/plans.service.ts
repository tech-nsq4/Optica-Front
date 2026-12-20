import { api } from "@/shared/services/api";

export interface Plan {
  id: number;
  name: string;
  name_ar: string;
  slug: string;
  price: number;
  pricing: string;
  branch_limit: number | null;
  user_limit: number | null;
  sms_quota: number;
  is_public: boolean;
  is_active: boolean;
  subscribers?: {
    total: number;
    active: number;
    trial: number;
  };
  features?: Record<string, boolean>;
}

export interface PlansResponse {
  message: string;
  data: { plans: Plan[] };
}

export const plansService = {
  list: () => api.get<PlansResponse>("admin/plans"),

  get: (id: number) =>
    api.get<{ message: string; data: { plan: Plan } }>(`admin/plans/${id}`),

  create: (body: Record<string, unknown>) =>
    api.post<{ message: string; data: { plan: Plan } }>("admin/plans", body),

  update: (id: number, body: Record<string, unknown>) =>
    api.put<{ message: string; data: { plan: Plan } }>(`admin/plans/${id}`, body),

  deactivate: (id: number) =>
    api.patch<{ message: string; data: { plan: Plan } }>(`admin/plans/${id}`, { is_active: false }),

  activate: (id: number) =>
    api.patch<{ message: string; data: { plan: Plan } }>(`admin/plans/${id}`, { is_active: true }),
};