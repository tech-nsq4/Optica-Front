import { api } from "@/shared/services/api";

export interface Insurer {
  id: number;
  name: string;
  name_ar: string;
  nphies_payer_id: string;
  is_active: boolean;
  sort: number;
  created_at: string;
  updated_at: string;
}

export interface InsurersResponse {
  message: string;
  data: { insurers: Insurer[] };
}

export interface InsurerResponse {
  message: string;
  data: { insurer: Insurer };
}

export interface InsurerPayload {
  name: string;
  name_ar: string;
  nphies_payer_id?: string;
  is_active?: boolean;
  sort?: number;
}

export const insurersService = {
  /** GET /subscriber/insurers */
  list: (params?: { active_only?: boolean }) => {
    const qs = params?.active_only ? "?active_only=true" : "";
    return api.get<InsurersResponse>(`subscriber/insurers${qs}`);
  },

  /** GET /subscriber/insurers/:id */
  get: (id: number) => api.get<InsurerResponse>(`subscriber/insurers/${id}`),

  /** POST /subscriber/insurers */
  create: (payload: InsurerPayload) =>
    api.post<InsurerResponse>("subscriber/insurers", payload),

  /** PUT /subscriber/insurers/:id */
  update: (id: number, payload: InsurerPayload) =>
    api.put<InsurerResponse>(`subscriber/insurers/${id}`, payload),

  /** DELETE /subscriber/insurers/:id */
  remove: (id: number) =>
    api.delete<{ message: string }>(`subscriber/insurers/${id}`),
};
