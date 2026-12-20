import { api } from "@/shared/services/api";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface City {
  id: number;
  name: string;
  name_ar: string;
  slug: string;
  is_active: boolean;
  sort: number;
  areas_count: number;
}

export interface Area {
  id: number;
  city_id: number;
  name: string;
  name_ar: string;
  slug: string;
  is_active: boolean;
  sort: number;
  city?: { id: number; name: string; name_ar: string; slug: string };
}

export interface CitiesResponse {
  message: string;
  data: { cities: City[] };
}

export interface AreasResponse {
  message: string;
  data: { areas: Area[] };
}

// ─── Service ──────────────────────────────────────────────────────────────────

export const citiesService = {
  list: (q = "") =>
    api.get<CitiesResponse>(`admin/cities?active_only=true&q=${q}`),

  create: (body: Record<string, unknown>) =>
    api.post<{ message: string; data: { city: City } }>("admin/cities", body),

  update: (id: number, body: Record<string, unknown>) =>
    api.put<{ message: string; data: { city: City } }>(`admin/cities/${id}`, body),

  delete: (id: number) =>
    api.delete<{ message: string }>(`admin/cities/${id}`),
};

export const areasService = {
  list: (cityId: number) =>
    api.get<AreasResponse>(`admin/areas?city_id=${cityId}&active_only=true`),

  create: (body: Record<string, unknown>) =>
    api.post<{ message: string; data: { area: Area } }>("admin/areas", body),

  update: (id: number, body: Record<string, unknown>) =>
    api.put<{ message: string; data: { area: Area } }>(`admin/areas/${id}`, body),

  delete: (id: number) =>
    api.delete<{ message: string }>(`admin/areas/${id}`),
};
