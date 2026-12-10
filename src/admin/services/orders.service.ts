import { api } from "@/shared/services/api";

// ─── Types ────────────────────────────────────────────────────────────────────

export type OrderStage = "new" | "lab" | "qc" | "ready" | "delivered";

export interface Lab {
  id: number;
  name: string;
  phone: string | null;
  email: string | null;
  is_internal: boolean;
  is_active: boolean;
}

export interface LabsResponse {
  message: string;
  data: { labs: Lab[] };
}

export interface BoardColumn {
  stage: OrderStage;
  label: string;
  count: number;
  orders: unknown[]; 
}

export interface OrdersBoardResponse {
  message: string;
  data: { columns: Record<OrderStage, BoardColumn> };
  meta: {
    late_count: number;
    due_today_count: number;
  };
}

export interface OrderResponse {
  message: string;
  data: { order: unknown };
}

export interface UpdateStagePayload {
  stage: OrderStage;
  lab_id?: number;
  note?: string;
}

export interface NotifyPayload {
  channel?: "sms" | "whatsapp" | "email";
  message?: string;
}

export interface DeliverPayload {
  payments: Array<{
    method: string;
    amount: number;
    reference?: string;
  }>;
}

// ─── Service ──────────────────────────────────────────────────────────────────

export const ordersService = {
  labs: () =>
    api.get<LabsResponse>("subscriber/labs"),

  board: (branchId?: number) => {
    const qs = new URLSearchParams({ view: "board" });
    if (branchId) qs.set("branch_id", String(branchId));
    return api.get<OrdersBoardResponse>(`subscriber/orders?${qs}`);
  },

  get: (orderId: number | string) =>
    api.get<OrderResponse>(`subscriber/orders/${orderId}`),

  updateStage: (orderId: number | string, payload: UpdateStagePayload) =>
    api.patch<{ message: string }>(`subscriber/orders/${orderId}/stage`, payload),

  notify: (orderId: number | string, payload?: NotifyPayload) =>
    api.post<{ message: string }>(`subscriber/orders/${orderId}/notify`, payload ?? {}),

  deliver: (orderId: number | string, payload?: DeliverPayload) =>
    api.post<{ message: string }>(`subscriber/orders/${orderId}/deliver`, payload ?? {}),
};
