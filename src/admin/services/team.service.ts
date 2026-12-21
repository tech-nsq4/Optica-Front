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
  email: string | null;
  title: string | null;
  employee_no: string | null;
  national_id: string | null;
  role_id: number;
  role: TeamRole;
  all_branches: boolean;
  default_branch_id: number;
  default_branch: TeamBranch;
  branches: TeamBranch[];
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
  page?: number;
  per_page?: number;
}

export interface CreateMemberPayload {
  name: string;
  phone: string;
  password: string;
  password_confirmation: string;
  role_id: number;
  email?: string;
  title?: string;
  employee_no?: string;
  national_id?: string;
  branch_scope: "all" | "specific";
  branch_ids?: number[];
  default_branch_id?: number;
  must_change_password?: boolean;
  is_active?: boolean;
  login_hours?: string | null;
}

export interface UpdateMemberPayload {
  name?: string;
  phone?: string;
  email?: string;
  title?: string;
  employee_no?: string;
  national_id?: string;
  role_id?: number;
  branch_scope?: "all" | "specific";
  branch_ids?: number[];
  default_branch_id?: number;
  is_active?: boolean;
  login_hours?: string | null;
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
    if (params?.status)   qs.set("status",   params.status);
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
