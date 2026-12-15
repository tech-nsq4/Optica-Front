import { api } from "@/shared/services/api";
import type { SubscriberUser } from "@/admin/services/auth.service";

// ─── Types ────────────────────────────────────────────────────────────────────

// Step 1a: Request OTP
export interface SignupRequestOtpPayload {
  phone: string;
  name: string;         // owner name
  password: string;
  password_confirmation: string;
}

export interface SignupRequestOtpResponse {
  message: string;
  data: {
    sent: boolean;
    challenge_token: string;
    expires_at: string;
  };
}

// Step 1b: Verify OTP
export interface SignupVerifyOtpPayload {
  challenge_token: string;
  code: string;
}

export interface SignupVerifyOtpResponse {
  message: string;
  data: {
    signup_token: string;
    expires_at: string;
  };
}

// Step 2: Organization details
export interface SignupOrganizationPayload {
  signup_token: string;
  name: string;
  name_en?: string;
  slug: string;
  vat_number?: string;
  cr_number?: string;
  city_id: number;
  area_id?: number | null;
  branch_count: number;
  deals_with_insurance: boolean;
  accept_terms: boolean;
}

export interface SignupOrganizationResponse {
  message: string;
  data: {
    signup_token: string;
    organization: {
      name: string;
      slug: string;
      vat_number: string | null;
      cr_number: string | null;
      city_id: number;
      area_id: number | null;
      branch_count: number;
      deals_with_insurance: boolean;
    };
  };
}

// Step 3: Branch (final step — returns token + user)
export interface SignupBranchPayload {
  signup_token: string;
  name: string;
  name_en?: string;
  city_id: number;
  area_id?: number | null;
  phone?: string;
}

export interface SignupBranchResponse {
  message: string;
  data: {
    token: string;
    token_type: string;
    expires_at: string;
    must_change_password: boolean;
    user: SubscriberUser;
    subscriber: {
      id: number;
      name: string;
      slug: string;
      status: string;
      trial_ends_at: string;
      cr_number: string | null;
      vat_number: string | null;
    };
  };
}

// Slug availability check
export interface SlugCheckResponse {
  message: string;
  data: {
    slug: string;
    available: boolean;
  };
}

// ─── Service ──────────────────────────────────────────────────────────────────

export const signupService = {
  // خطوة 1أ: إرسال OTP
  requestOtp: (payload: SignupRequestOtpPayload) =>
    api.post<SignupRequestOtpResponse>("subscriber/auth/signup/account", payload),

  // خطوة 1ب: التحقق من OTP
  verifyOtp: (payload: SignupVerifyOtpPayload) =>
    api.post<SignupVerifyOtpResponse>("subscriber/auth/signup/account", payload),

  // خطوة 2: بيانات المنشأة
  saveOrganization: (payload: SignupOrganizationPayload) =>
    api.post<SignupOrganizationResponse>("subscriber/auth/signup/organization", payload),

  // خطوة 3: بيانات الفرع الأول → حساب جاهز
  saveBranch: (payload: SignupBranchPayload) =>
    api.post<SignupBranchResponse>("subscriber/auth/signup/branch", payload),

  // التحقق من توفر الـ slug
  checkSlug: (slug: string) =>
    api.get<SlugCheckResponse>(`subscriber/auth/signup/slug-available?slug=${encodeURIComponent(slug)}`),

  // جلب قائمة المدن (عام - بدون مصادقة)
  getCities: (q = "") =>
    api.get<{ message: string; data: { cities: Array<{ id: number; name: string; name_ar: string; slug: string; sort: number; areas_count: number }> } }>(`subscriber/auth/signup/cities?active_only=true&q=${q}`),

  // جلب قائمة الأحياء (عام - بدون مصادقة)
  getAreas: (cityId: number) =>
    api.get<{ message: string; data: { areas: Array<{ id: number; city_id: number; name: string; name_ar: string; slug: string; sort: number }> } }>(`subscriber/auth/signup/areas?city_id=${cityId}&active_only=true`),
};
