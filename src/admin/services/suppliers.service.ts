import { api } from "@/shared/services/api";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface Supplier {
  id: number;
  name: string;
  phone: string;
  email: string | null;
  is_active: boolean;
}

export interface SuppliersListResponse {
  message: string;
  data: {
    suppliers: Supplier[];
  };
}

export interface SupplierResponse {
  message: string;
  data: {
    supplier: Supplier;
  };
}

export interface CreateSupplierPayload {
  name: string;
  phone: string;
  email?: string;
  is_active?: boolean;
}

export interface UpdateSupplierPayload {
  name?: string;
  phone?: string;
  email?: string;
  is_active?: boolean;
}

// ─── Service ──────────────────────────────────────────────────────────────────

export const suppliersService = {
  list: () =>
    api.get<SuppliersListResponse>("subscriber/suppliers"),

  get: (id: number) =>
    api.get<SupplierResponse>(`subscriber/suppliers/${id}`),

  create: (payload: CreateSupplierPayload) =>
    api.post<SupplierResponse>("subscriber/suppliers", payload),

  update: (id: number, payload: UpdateSupplierPayload) =>
    api.put<SupplierResponse>(`subscriber/suppliers/${id}`, payload),

  delete: (id: number) =>
    api.delete<{ message: string }>(`subscriber/suppliers/${id}`),
};
