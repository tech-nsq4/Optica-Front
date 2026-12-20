import { api } from "@/shared/services/api";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface VatSettings {
  rate: number;
  effective_from: string; // "YYYY-MM-DD"
}

export interface GeneralSettingsData {
  vat: VatSettings;
  currency: string;
  currency_label: string;
  seller_name: string;
  seller_vat_number: string;
  require_owner_2fa: boolean;
  require_staff_2fa: boolean;
  password_min_length: number;
  lockout_attempts: number;
}

export interface SmsProviderData {
  provider: string;
  sender_id: string;
  api_key_hint: string | null;
}

export interface WhatsappProviderData {
  provider: string;
  status: string;
  api_key_hint: string | null;
}

export interface PaymentProviderData {
  gateway: string;
  environment: string;
  secret_hint: string | null;
}

export interface InsuranceProviderData {
  provider: string | null;
}

export interface ProvidersSettingsData {
  sms: SmsProviderData;
  whatsapp: WhatsappProviderData;
  payment: PaymentProviderData;
  insurance: InsuranceProviderData;
}

export interface ReferenceData {
  insurers_count: number;
}

export interface AllSettings {
  general: GeneralSettingsData;
  providers: ProvidersSettingsData;
  reference: ReferenceData;
}

export interface SettingsResponse {
  message: string;
  data: { settings: AllSettings };
}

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

export interface Announcement {
  id: number;
  message: string;
  type: "info" | "warning" | "error";
  starts_on: string;
  ends_on: string;
  published_at: string;
  created_by_admin_id: number;
  created_at: string;
  updated_at: string;
}

export interface AnnouncementsResponse {
  message: string;
  data: { announcements: Announcement[] };
}

export interface AnnouncementResponse {
  message: string;
  data: { announcement: Announcement };
}

// ─── Service ──────────────────────────────────────────────────────────────────

export const settingsService = {
  // All settings (GET)
  getAll: () =>
    api.get<SettingsResponse>("admin/settings"),

  // Update general settings (PUT)
  updateGeneral: (body: Partial<GeneralSettingsData & { vat_rate: number; vat_effective_from: string }>) =>
    api.put<SettingsResponse>("admin/settings/general", body),

  // Update providers settings (PUT)
  updateProviders: (body: Record<string, unknown>) =>
    api.put<SettingsResponse>("admin/settings/providers", body),

  // ── Insurers ────────────────────────────────────────────────────────────────

  listInsurers: (params?: { active_only?: boolean; q?: string }) => {
    const qs = new URLSearchParams();
    if (params?.active_only !== undefined) qs.set("active_only", String(params.active_only));
    if (params?.q !== undefined) qs.set("q", params.q);
    return api.get<InsurersResponse>(`admin/insurers?${qs.toString()}`);
  },

  createInsurer: (body: { name: string; name_ar: string; nphies_payer_id: string; is_active?: boolean; sort?: number }) =>
    api.post<InsurerResponse>("admin/insurers", body),

  getInsurer: (id: number) =>
    api.get<InsurerResponse>(`admin/insurers/${id}`),

  updateInsurer: (id: number, body: Partial<{ name: string; name_ar: string; nphies_payer_id: string; is_active: boolean; sort: number }>) =>
    api.put<InsurerResponse>(`admin/insurers/${id}`, body),

  deleteInsurer: (id: number) =>
    api.delete<{ message: string }>(`admin/insurers/${id}`),

  // ── Announcements ───────────────────────────────────────────────────────────

  listAnnouncements: () =>
    api.get<AnnouncementsResponse>("admin/announcements"),

  createAnnouncement: (body: { message: string; type: string; starts_on: string; ends_on: string }) =>
    api.post<AnnouncementResponse>("admin/announcements", body),
};
