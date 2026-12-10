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
  created_at: string;
  updated_at: string;
}

export interface EntityResponse {
  message: string;
  data: {
    subscriber: SubscriberEntity;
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
  /**
   * Get subscriber profile info
   * This uses the Super Admin endpoint to fetch complete subscriber data
   * since the subscriber API doesn't have a dedicated settings endpoint yet.
   */
  getEntity: (subscriberId: number) =>
    api.get<EntityResponse>(`admin/subscribers/${subscriberId}`),

  updateEntity: (subscriberId: number, payload: UpdateEntityPayload) =>
    api.put<EntityResponse>(`admin/subscribers/${subscriberId}`, payload),
};
