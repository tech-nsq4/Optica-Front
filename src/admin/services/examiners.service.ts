import { api } from "@/shared/services/api";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface Examiner {
  id: number;
  name: string;
  branch_id?: number;
  is_active?: boolean;
}

export interface ExaminersListResponse {
  message: string;
  data: { examiners: Examiner[] };
}

export interface ExaminerResponse {
  message: string;
  data: { examiner: Examiner };
}

export interface ExaminerPayload {
  name: string;
  branch_id?: number;
  is_active?: boolean;
}

// ─── Service ──────────────────────────────────────────────────────────────────

export const examinersService = {
  list: (branchId?: number) => {
    const qs = branchId ? `?branch_id=${branchId}` : "";
    return api.get<ExaminersListResponse>(`subscriber/examiners${qs}`);
  },

  create: (payload: ExaminerPayload) =>
    api.post<ExaminerResponse>("subscriber/examiners", payload),

  update: (id: number, payload: ExaminerPayload) =>
    api.put<ExaminerResponse>(`subscriber/examiners/${id}`, payload),

  remove: (id: number) =>
    api.delete<{ message: string }>(`subscriber/examiners/${id}`),
};
