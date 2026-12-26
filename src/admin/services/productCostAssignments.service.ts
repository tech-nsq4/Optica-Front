import { api } from "@/shared/services/api";

export interface UnknownCostProduct {
  product_id: number;
  sku: string;
  name: string;
  catalog_cost: number | null;
  qty: number;
  branches: Array<{ branch_id: number; branch_name: string; qty: number }>;
}
export interface UnknownCostProductsResponse {
  message?: string;
  data: { products: UnknownCostProduct[]; total_qty: number };
}

export interface CostAssignment {
  id: number;
  product: { id: number; sku: string; name: string };
  unit_cost: number;
  previous_cost: number | null;
  qty: number;
  value: number;
  branches: Array<{
    branch_id: number;
    qty: number;
    value: number;
    branch_name?: string;
    name?: string;
  }>;
  notes: string | null;
  created_by: { id: number; name: string };
  created_at: string;
  cancelled_at: string | null;
  cancelled_by: { id: number; name: string } | null;
  cancel_reason: string | null;
}
export interface CostAssignmentsResponse {
  message?: string;
  data: { assignments: CostAssignment[] };
}
export interface CostAssignmentResponse {
  message?: string;
  data: { assignment: CostAssignment };
}
export interface CreateCostAssignmentPayload {
  unit_cost: number;
  notes?: string;
}

const query = (params: Record<string, number | undefined>) => {
  const value = new URLSearchParams();
  Object.entries(params).forEach(([key, item]) => {
    if (item !== undefined) value.set(key, String(item));
  });
  const text = value.toString();
  return text ? `?${text}` : "";
};

export const productCostAssignmentsService = {
  unknownCost: () =>
    api.get<UnknownCostProductsResponse>("subscriber/products/unknown-cost"),
  assignments: (productId?: number) =>
    api.get<CostAssignmentsResponse>(
      `subscriber/products/cost-assignments${query({ product_id: productId })}`,
    ),
  create: (productId: number, payload: CreateCostAssignmentPayload) =>
    api.post<CostAssignmentResponse>(
      `subscriber/products/${productId}/cost-assignments`,
      payload,
    ),
  cancel: (assignmentId: number, reason: string) =>
    api.post<CostAssignmentResponse>(
      `subscriber/products/cost-assignments/${assignmentId}/cancel`,
      { reason },
    ),
};
