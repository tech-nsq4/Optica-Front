import { api } from "@/shared/services/api";

export interface Brand {
  id: number;
  name: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface BrandsResponse {
  message: string;
  data: { brands: Brand[] };
}

export interface BrandResponse {
  message: string;
  data: { brand: Brand };
}

export interface BrandPayload {
  name: string;
  is_active?: boolean;
}

export const brandsService = {
  /** GET /subscriber/brands?active_only=true&q= */
  list: (params?: { active_only?: boolean; q?: string }) => {
    const qs = new URLSearchParams();
    if (params?.active_only !== undefined)
      qs.set("active_only", String(params.active_only));
    if (params?.q !== undefined) qs.set("q", params.q);
    const query = qs.toString() ? `?${qs.toString()}` : "";
    return api.get<BrandsResponse>(`subscriber/brands${query}`);
  },

  /** GET /subscriber/brands/:id */
  get: (id: number) =>
    api.get<BrandResponse>(`subscriber/brands/${id}`),

  /** POST /subscriber/brands */
  create: (payload: BrandPayload) =>
    api.post<BrandResponse>("subscriber/brands", payload),

  /** PUT /subscriber/brands/:id */
  update: (id: number, payload: BrandPayload) =>
    api.put<BrandResponse>(`subscriber/brands/${id}`, payload),

  /** DELETE /subscriber/brands/:id */
  remove: (id: number) =>
    api.delete<{ message: string }>(`subscriber/brands/${id}`),
};
