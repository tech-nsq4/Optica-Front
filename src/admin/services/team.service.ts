import { api } from "@/shared/services/api";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface TeamRole {
  id: number;
  key: string;
  name: string;
}

export interface TeamBranch {
  id: number;
  code: string;
  name: string;
}

export interface TeamMember {
  id: number;
  name: string;
  phone: string;
  username: string | null;
  email: string | null;
  title: string | null;
  employee_no: string | null;
  national_id: string | null;
  role_id: number;
  role: TeamRole;
  all_branches: boolean;
  is_system_admin: boolean;
  default_branch_id: number;
  default_branch: TeamBranch;
  branches: TeamBranch[];
  commission_rate: number | null;
  salary?: number | null;
  overrides: unknown[];
  must_change_password: boolean;
  is_active: boolean;
  login_hours: string | null;
  last_login_at: string | null;
  is_owner: boolean;
  created_at: string;
}

export interface TeamListResponse {
  message: string;
  data: {
    members: TeamMember[];
    usage: { used: number; limit: number };
  };
  meta: {
    current_page: number;
    per_page: number;
    total: number;
    last_page: number;
  };
}

export interface TeamMemberResponse {
  message: string;
  data: { member: TeamMember };
}

export interface TeamListParams {
  q?: string;
  status?: "active" | "suspended";
  branch_id?: number;
  page?: number;
  per_page?: number;
}

export interface CreateMemberPayload {
  name: string;
  phone: string;
  password: string;
  password_confirmation: string;
  role_id: number;
  username?: string | null;
  email?: string | null;
  title?: string | null;
  employee_no?: string | null;
  national_id?: string | null;
  all_branches?: boolean;
  branch_scope?: "all" | "some" | "specific";
  branch_ids?: number[];
  default_branch_id?: number | null;
  is_system_admin?: boolean;
  commission_rate?: number | null;
  salary?: number;
  must_change_password?: boolean;
  is_active?: boolean;
  login_hours?: string | null;
  overrides?: { permission: string; effect: "allow" | "deny" }[];
}

export interface UpdateMemberPayload {
  name?: string;
  phone?: string;
  username?: string | null;
  email?: string | null;
  title?: string | null;
  employee_no?: string | null;
  national_id?: string | null;
  role_id?: number;
  all_branches?: boolean;
  branch_scope?: "all" | "some" | "specific";
  branch_ids?: number[];
  default_branch_id?: number | null;
  is_system_admin?: boolean;
  commission_rate?: number | null;
  salary?: number;
  is_active?: boolean;
  login_hours?: string | null;
  overrides?: { permission: string; effect: "allow" | "deny" }[];
}

export interface ResetPasswordPayload {
  password: string;
  must_change_password?: boolean;
}

// ─── Service ──────────────────────────────────────────────────────────────────

export const teamService = {
  list: (params?: TeamListParams) => {
    const qs = new URLSearchParams();
    if (params?.q)        qs.set("q",        params.q);
    if (params?.status)    qs.set("status",    params.status);
      if (params?.branch_id) qs.set("branch_id", String(params.branch_id));
    if (params?.page)     qs.set("page",     String(params.page));
    if (params?.per_page) qs.set("per_page", String(params.per_page));
    return api.get<TeamListResponse>(`subscriber/team?${qs}`);
  },

  get: (id: number) =>
    api.get<TeamMemberResponse>(`subscriber/team/${id}`),

  create: (payload: CreateMemberPayload) =>
    api.post<TeamMemberResponse>("subscriber/team", payload),

  update: (id: number, payload: UpdateMemberPayload) =>
    api.put<TeamMemberResponse>(`subscriber/team/${id}`, payload),

  resetPassword: (id: number, payload: ResetPasswordPayload) =>
    api.post<TeamMemberResponse>(`subscriber/team/${id}/password`, payload),

  suspend: (id: number) =>
    api.post<TeamMemberResponse>(`subscriber/team/${id}/suspend`, {}),

  activate: (id: number) =>
    api.post<TeamMemberResponse>(`subscriber/team/${id}/activate`, {}),

  logoutAll: (id: number) =>
    api.post<{ message: string }>(`subscriber/team/${id}/logout-all`, {}),
};

