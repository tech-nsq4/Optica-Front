import { api } from "@/shared/services/api";

export interface Category {
  id: number;
  name: string;
  name_ar: string;
  slug: string;
  requires_brand: boolean;
  track_stock_default: boolean;
  sort: number;
  is_system: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface CategoriesResponse {
  message: string;
  data: { categories: Category[] };
}

export interface CategoryResponse {
  message: string;
  data: { category: Category };
}

export interface CategoryPayload {
  name: string;
  name_ar: string;
  requires_brand?: boolean;
  track_stock_default?: boolean;
  sort?: number;
  is_active?: boolean;
}

export const categoriesService = {
  /** GET /subscriber/categories */
  list: () =>
    api.get<CategoriesResponse>("subscriber/categories"),

  /** GET /subscriber/categories/:id */
  get: (id: number) =>
    api.get<CategoryResponse>(`subscriber/categories/${id}`),

  /** POST /subscriber/categories */
  create: (payload: CategoryPayload) =>
    api.post<CategoryResponse>("subscriber/categories", payload),

  /** PUT /subscriber/categories/:id */
  update: (id: number, payload: CategoryPayload) =>
    api.put<CategoryResponse>(`subscriber/categories/${id}`, payload),

  /** DELETE /subscriber/categories/:id  (system categories will return an error) */
  remove: (id: number) =>
    api.delete<{ message: string }>(`subscriber/categories/${id}`),
};
