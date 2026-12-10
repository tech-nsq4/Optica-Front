import { api } from "@/shared/services/api";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface LoginPayload {
  email: string;
  password: string;
}

export interface LoginResponse {
  message: string;
  data: {
    // two-factor مطلوب
    requires_two_factor?: boolean;
    challenge_token?: string;
    expires_at?: string;
    // login مباشر بدون two-factor
    token?: string;
    token_type?: string;
    admin?: AdminUser;
  };
}

export interface TwoFactorPayload {
  challenge_token: string;
  code: string;
}

export interface AdminUser {
  id: number;
  name: string;
  email: string;
  role: string;
  role_label: string;
  is_active: boolean;
  status: string;
  two_factor_enabled: boolean;
  permissions: string[];
  last_login_at: string;
  created_at: string;
}

export interface TwoFactorResponse {
  message: string;
  data: {
    token: string;
    token_type: string;
    expires_at: string;
    admin: AdminUser;
  };
}

// ─── Service ──────────────────────────────────────────────────────────────────

export const authService = {
  login: (payload: LoginPayload) =>
    api.post<LoginResponse>("admin/auth/login", payload),

  twoFactor: (payload: TwoFactorPayload) =>
    api.post<TwoFactorResponse>("admin/auth/two-factor", payload),
};
