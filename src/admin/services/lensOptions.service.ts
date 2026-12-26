import { api } from "@/shared/services/api";

// ─── Types ────────────────────────────────────────────────────────────────────

export type LensOptionKind = "lens_type" | "coating";

export interface LensOption {
  id: number;
  kind: LensOptionKind;
  name: string;
  is_active: boolean;
  sort: number;
}

export interface LensOptionsData {
  lens_types: LensOption[];
  coatings: LensOption[];
}

export interface LensOptionsResponse {
  message: string;
  data: LensOptionsData;
}

export interface LensOptionResponse {
  message: string;
  data: { lens_option: LensOption };
}

export interface CreateLensOptionPayload {
  kind: LensOptionKind;
  name: string;
  is_active?: boolean;
  sort?: number;
}

export interface UpdateLensOptionPayload {
  name?: string;
  is_active?: boolean;
  sort?: number;
}

// ─── Service ──────────────────────────────────────────────────────────────────

export const lensOptionsService = {
  /**
   * GET /subscriber/lens-options
   * - بدون باراميترات: كل الاختيارات (نشط وغير نشط) لشاشة الإعدادات
   * - active_only=1: النشط فقط لنقطة البيع
   * - kind: نوع واحد (lens_type / coating)
   */
  list: (params?: { active_only?: boolean; kind?: LensOptionKind }) => {
    const qs = new URLSearchParams();
    if (params?.active_only) qs.set("active_only", "1");
    if (params?.kind) qs.set("kind", params.kind);
    const query = qs.toString() ? `?${qs.toString()}` : "";
    return api.get<LensOptionsResponse>(`subscriber/lens-options${query}`);
  },

  /** POST /subscriber/lens-options — يتطلب settings.manage */
  create: (payload: CreateLensOptionPayload) =>
    api.post<LensOptionResponse>("subscriber/lens-options", payload),

  /** PUT /subscriber/lens-options/:id — kind ما ينفعش يتغير */
  update: (id: number, payload: UpdateLensOptionPayload) =>
    api.put<LensOptionResponse>(`subscriber/lens-options/${id}`, payload),

  /** DELETE /subscriber/lens-options/:id — الطلبات القديمة لا تتأثر */
  remove: (id: number) =>
    api.delete<{ message: string }>(`subscriber/lens-options/${id}`),
};
