import { api } from "@/shared/services/api";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface Prescription {
  id: number;
  customer_id: number;
  customer: {
    id: number;
    name: string;
    phone: string;
  };
  examiner_id: number;
  examiner: {
    id: number;
    name: string;
    title: string | null;
  };
  branch_id: number;
  branch: {
    id: number;
    code: string;
    name: string;
  };
  type: "distance" | "reading" | "both";
  status: "draft" | "final";
  examined_at: string;
  created_at: string;
  updated_at: string;
  // Optometry data
  od: {
    sph: number | null;
    cyl: number | null;
    axis: number | null;
    add: number | null;
    prism: number | null;
    base: string | null;
    va: string | null;
  };
  os: {
    sph: number | null;
    cyl: number | null;
    axis: number | null;
    add: number | null;
    prism: number | null;
    base: string | null;
    va: string | null;
  };
  pd_far: number | null;
  pd_near: number | null;
  notes: string | null;
}

export interface PrescriptionKPIs {
  today: number;
  today_final: number;
  today_draft: number;
  month: number;
  conversion_pct: number;
  waiting: number;
}

export interface PrescriptionsListResponse {
  message: string;
  data: {
    prescriptions: Prescription[];
    kpis: PrescriptionKPIs;
  };
  meta: {
    current_page: number;
    per_page: number;
    total: number;
    last_page: number;
  };
}

export interface Customer {
  id: number;
  name: string;
  phone: string;
  national_id: string | null;
  national_id_masked: string | null;
  birth_date: string | null;
  gender: "male" | "female" | null;
  preferred_channel: string | null;
  is_business: boolean;
  vat_number: string | null;
  cr_number: string | null;
  address: string | null;
  marketing_consent: boolean;
  health_data_consent: boolean;
  total_purchases: number;
  currency: string;
  last_exam_at: string | null;
  next_exam_at: string | null;
  archived_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface Examiner {
  id: number;
  name: string;
  title: string | null;
}

export interface CreateContextResponse {
  message: string;
  data: {
    customer: Customer;
    appointment: unknown | null;
    previous: Prescription | null;
    examiners: Examiner[];
    defaults: {
      examiner_id: number;
      branch_id: number;
      type: "distance" | "reading" | "both";
      examined_at: string;
    };
  };
}

export interface PrescriptionResponse {
  message: string;
  data: {
    prescription: Prescription;
  };
}

export interface PrescriptionPayload {
  customer_id: number;
  examiner_id: number;
  branch_id: number;
  type: "distance" | "reading" | "both";
  examined_at: string;
  status: "draft" | "final";
  od_sph?: number | null;
  od_cyl?: number | null;
  od_axis?: number | null;
  od_add?: number | null;
  os_sph?: number | null;
  os_cyl?: number | null;
  os_axis?: number | null;
  os_add?: number | null;
  pd_far?: number | null;
  pd_near?: number | null;
  needs_glasses?: boolean;
  notes?: string | null;
}

export interface ListParams {
  period?: "today" | "week" | "month" | "all";
  status?: "draft" | "final";
  examiner_id?: number;
  customer_id?: number;
  branch_id?: number;
  q?: string;
  page?: number;
  per_page?: number;
}

// ─── Service ──────────────────────────────────────────────────────────────────

export const prescriptionsService = {
  list: (params?: ListParams) => {
    const qs = new URLSearchParams();
    if (params?.period)      qs.set("period",      params.period);
    if (params?.status)      qs.set("status",      params.status);
    if (params?.examiner_id) qs.set("examiner_id", String(params.examiner_id));
    if (params?.customer_id) qs.set("customer_id", String(params.customer_id));
      if (params?.branch_id)   qs.set("branch_id",   String(params.branch_id));
    if (params?.q)           qs.set("q",           params.q);
    if (params?.page)        qs.set("page",        String(params.page));
    if (params?.per_page)    qs.set("per_page",    String(params.per_page));
    return api.get<PrescriptionsListResponse>(`subscriber/prescriptions?${qs}`);
  },

  createContext: (customerId: number) =>
    api.get<CreateContextResponse>(`subscriber/prescriptions/create?customer_id=${customerId}`),

  get: (id: number) =>
    api.get<PrescriptionResponse>(`subscriber/prescriptions/${id}`),

  create: (payload: PrescriptionPayload) =>
    api.post<PrescriptionResponse>("subscriber/prescriptions", payload),

  update: (id: number, payload: Partial<PrescriptionPayload>) =>
    api.patch<PrescriptionResponse>(`subscriber/prescriptions/${id}`, payload),

  amend: (id: number, payload: Partial<PrescriptionPayload>) =>
    api.post<PrescriptionResponse>(`subscriber/prescriptions/${id}/amend`, payload),

  print: (id: number) =>
    api.getBlob(`subscriber/prescriptions/${id}/print`),
};

