import { api } from "@/shared/services/api";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface AdminLoginPayload {
  phone: string;
  password: string;
  slug: string;
}

export interface SubscriberInfo {
  id: number;
  name: string;
  slug: string;
  status: string;
}

export interface SubscriberUser {
  id: number;
  name: string;
  phone: string;
  email: string | null;
  title: string;
  employee_no: string | null;
  all_branches: boolean;
  default_branch_id: number | null;
  must_change_password: boolean;
  is_active: boolean;
  last_login_at: string | null;
  subscriber: SubscriberInfo;
  role?: {
    id: number;
    key: string;
    name: string;
    is_owner?: boolean;
    permissions?: string[];
  };
  permissions?: string[];
  created_at: string;
  updated_at: string;
}

export interface AdminLoginResponse {
  message: string;
  data: {
    token: string;
    token_type: string;
    expires_at: string;
    must_change_password: boolean;
    user: SubscriberUser;
  };
}

// ─── Forgot Password ──────────────────────────────────────────────────────────

export interface RequestOtpPayload {
  phone: string;
}

export interface RequestOtpResponse {
  message: string;
  data: {
    sent: boolean;
    expires_at: string;
  };
}

export interface VerifyOtpPayload {
  phone: string;
  otp: string;
}

export interface VerifyOtpResponse {
  message: string;
  data: {
    reset_token: string;
    expires_at: string;
  };
}

export interface ResetPasswordPayload {
  reset_token: string;
  password: string;
  password_confirmation: string;
}

export interface ResetPasswordResponse {
  message: string;
  data: {
    user: SubscriberUser;
  };
}

// ─── Service ──────────────────────────────────────────────────────────────────

export const adminAuthService = {
  login: (payload: AdminLoginPayload) =>
    api.post<AdminLoginResponse>("subscriber/auth/login", payload),

  logout: () =>
    api.post<{ message: string }>("subscriber/auth/logout", {}),

  requestOtp: (payload: RequestOtpPayload) =>
    api.post<RequestOtpResponse>("subscriber/auth/password/otp", payload),

  verifyOtp: (payload: VerifyOtpPayload) =>
    api.post<VerifyOtpResponse>("subscriber/auth/password/verify", payload),

  resetPassword: (payload: ResetPasswordPayload) =>
    api.post<ResetPasswordResponse>("subscriber/auth/password/reset", payload),
};
