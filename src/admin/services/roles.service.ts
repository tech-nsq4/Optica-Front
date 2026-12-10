import { api } from "@/shared/services/api";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface ApiRole {
  id: number;
  key: string;
  name: string;
  is_system: boolean;
  permissions: string[];
  members_count?: number;
}

export interface RolesListResponse {
  message: string;
  data: { roles: ApiRole[] };
}

export interface RoleResponse {
  message: string;
  data: { role: ApiRole };
}

export interface RolePayload {
  name: string;
  permissions: string[];
}

// ─── Service ──────────────────────────────────────────────────────────────────

export const rolesService = {
  list: () =>
    api.get<RolesListResponse>("subscriber/roles"),

  create: (payload: RolePayload) =>
    api.post<RoleResponse>("subscriber/roles", payload),

  update: (id: number, payload: RolePayload) =>
    api.put<RoleResponse>(`subscriber/roles/${id}`, payload),

  remove: (id: number) =>
    api.delete<{ message: string }>(`subscriber/roles/${id}`),
};
