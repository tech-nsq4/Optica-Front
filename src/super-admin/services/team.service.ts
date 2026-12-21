import { api } from "@/shared/services/api";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface TeamMember {
  id: number;
  name: string;
  email: string;
  role: string;
  role_label: string;
  is_active: boolean;
  status: "active" | "invited" | "suspended" | string;
  is_protected: boolean;
  two_factor_status: "enabled" | "pending" | string;
  two_factor_required: boolean;
  two_factor_enabled: boolean;
  permissions: string[];
  last_login_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface TeamMembersResponse {
  message: string;
  data: { members: TeamMember[] };
}

export interface InviteMemberResponse {
  message: string;
  data: { member: TeamMember };
}

export type GrantValue = "allow" | "deny" | "owner_approval" | "read" | string;

export interface TeamRole {
  key: string;
  label: string;
  protected: boolean;
}

export interface TeamPermission {
  key: string;
  label: string;
  grants: Record<string, GrantValue>;
}

export interface RoleMatrixResponse {
  message: string;
  data: {
    roles: TeamRole[];
    permissions: TeamPermission[];
  };
}

export interface ChangePasswordBody {
  password: string;
  password_confirmation: string;
  logout_all: boolean;
}

export interface ChangePasswordResponse {
  message: string;
}

export const teamService = {
  list: () => api.get<TeamMembersResponse>("admin/team"),

  roleMatrix: () => api.get<RoleMatrixResponse>("admin/team/roles"),

  invite: (body: { name: string; email: string; role: string }) =>
    api.post<InviteMemberResponse>("admin/team", body),

  update: (id: number, body: Partial<{ name: string; email: string; role: string; is_active: boolean }>) =>
    api.put<InviteMemberResponse>(`admin/team/${id}`, body),

  suspend: (id: number) =>
    api.post<InviteMemberResponse>(`admin/team/${id}/suspend`, {}),

  activate: (id: number) =>
    api.put<InviteMemberResponse>(`admin/team/${id}`, { is_active: true, status: "active" }),

  changePassword: (id: number, body: ChangePasswordBody) =>
    api.post<ChangePasswordResponse>(`admin/team/${id}/password`, body),
};
