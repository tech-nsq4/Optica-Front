import { api } from "@/shared/services/api";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface SubscriberEntity {
  id: number;
  name: string;
  name_en: string | null;
  slug: string;
  vat_number: string | null;
  cr_number: string | null;
  activity: string | null;
  moh_license: string | null;
  has_linked_zatca?: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface EntityResponse {
  message: string;
  data: {
    // السيرفر بيرجع organization — نقبل الاتنين للتوافق
    organization?: SubscriberEntity;
    subscriber?: SubscriberEntity;
  };
}

export interface UpdateEntityPayload {
  name?: string;
  name_en?: string;
  vat_number?: string;
  cr_number?: string;
  activity?: string;
  moh_license?: string;
}

// ─── Service ──────────────────────────────────────────────────────────────────

export const settingsService = {
  getEntity: (_subscriberId?: number) =>
    api.get<EntityResponse>("subscriber/settings/organization"),

  updateEntity: (_subscriberId: number | undefined, payload: UpdateEntityPayload) =>
    api.put<EntityResponse>("subscriber/settings/organization", payload),
};
