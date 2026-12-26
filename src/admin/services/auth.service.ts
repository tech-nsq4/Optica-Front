import { api } from "@/shared/services/api";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface AdminLoginPayload {
  login?: string;
  phone?: string;
  password: string;
  slug?: string;
  remember?: boolean;
}

export interface SubscriberInfo {
  id: number;
  name: string;
  slug: string;
  status: string;
}

export interface BranchRef {
  id: number;
  code: string | null;
  name: string;
}

export interface BranchSession {
  all_branches: boolean;
  is_system_admin: boolean;
  requires_selection: boolean;
  date: string;                       // "YYYY-MM-DD" بتوقيت الرياض
  working_branch: BranchRef | null;
  branches: BranchRef[];              // الفروع المتاحة للاختيار
}

export interface SubscriberUser {
  id: number;
  name: string;
  phone: string;
  username: string | null;
  email: string | null;
  title: string;
  employee_no: string | null;
  all_branches: boolean;
  is_system_admin: boolean;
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
    expires_at: string | null;
    must_change_password: boolean;
    user: SubscriberUser;
    branch_session: BranchSession;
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

export interface GetMeResponse {
  message: string;
  data: {
    user: SubscriberUser;
    branch_session: BranchSession;
  };
}

export interface BranchSessionResponse {
  message: string;
  data: {
    branch_session: BranchSession;
  };
}

// ─── Service ──────────────────────────────────────────────────────────────────

export const adminAuthService = {
  login: (payload: AdminLoginPayload) =>
    api.post<AdminLoginResponse>("subscriber/auth/login", payload),

  logout: () =>
    api.post<{ message: string }>("subscriber/auth/logout", {}),

  getMe: () =>
    api.get<GetMeResponse>("subscriber/auth/me"),

  getBranchSession: () =>
    api.get<BranchSessionResponse>("subscriber/auth/branch"),

  selectBranch: (branch_id: number) =>
    api.post<BranchSessionResponse>("subscriber/auth/branch", { branch_id }),

  requestOtp: (payload: RequestOtpPayload) =>
    api.post<RequestOtpResponse>("subscriber/auth/password/otp", payload),

  verifyOtp: (payload: VerifyOtpPayload) =>
    api.post<VerifyOtpResponse>("subscriber/auth/password/verify", payload),

  resetPassword: (payload: ResetPasswordPayload) =>
    api.post<ResetPasswordResponse>("subscriber/auth/password/reset", payload),
};
