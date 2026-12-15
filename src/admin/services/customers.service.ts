import { api } from "@/shared/services/api";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface CustomerInsurance {
  insurer_id: number;
  insurer_name?: string;
  policy_no: string;
  member_no: string;
  class: string;
  optical_cap: number;
  starts_at?: string; // TODO: confirm format (ISO date string?)
  expires_at: string;
}

export interface Customer {
  id: number;
  name: string;
  phone: string;
  national_id: string | null;
  birth_date: string | null;
  gender: "male" | "female" | null;
  preferred_channel: "sms" | "whatsapp" | "email" | null;
  is_business: boolean;
  marketing_consent: boolean;
  health_data_consent: boolean;
  insurance: CustomerInsurance | null;
  visits_count?: number;
  total_purchases?: number;
  last_exam_date?: string | null;
  created_at: string;
  updated_at: string;
}

export interface CustomersListResponse {
  message: string;
  data: { customers: Customer[] };
  meta: {
    current_page: number;
    per_page: number;
    total: number;
    last_page: number;
  };
}

export interface CustomerResponse {
  message: string;
  data: { customer: Customer };
}

export interface LookupResponse {
  message: string;
  data: {
    exists: boolean;
    customer: Customer | null;
  };
}

export interface CustomersParams {
  q?: string;
  insurance?: string;
  b2b?: boolean;
  branch_id?: number;
  page?: number;
  per_page?: number;
}

export interface CreateCustomerPayload {
  name: string;
  phone: string;
  national_id?: string;
  birth_date?: string;
  gender?: "male" | "female";
  preferred_channel?: string;
  insurer_id?: number | null;
  policy_no?: string;
  member_no?: string;
  class?: string;
  optical_cap?: number;
  starts_at?: string;
  expires_at?: string;
  is_business?: boolean;
  vat_number?: string;
  cr_number?: string;
  marketing_consent?: boolean;
  health_data_consent?: boolean;
}

// ─── Service ──────────────────────────────────────────────────────────────────

export const customersService = {
  list: (params?: CustomersParams) => {
    const qs = new URLSearchParams();
    if (params?.q           !== undefined) qs.set("q",          params.q);
    if (params?.insurance   !== undefined) qs.set("insurance",  params.insurance);
    if (params?.b2b         !== undefined) qs.set("b2b",        String(params.b2b));
    if (params?.branch_id   !== undefined) qs.set("branch_id",  String(params.branch_id));
    if (params?.page        !== undefined) qs.set("page",       String(params.page));
    if (params?.per_page    !== undefined) qs.set("per_page",   String(params.per_page));
    return api.get<CustomersListResponse>(`subscriber/customers?${qs}`);
  },

  lookup: (phone: string) =>
    api.get<LookupResponse>(`subscriber/customers/lookup?phone=${encodeURIComponent(phone)}`),

  get: (id: number) =>
    api.get<CustomerResponse>(`subscriber/customers/${id}`),

  create: (payload: CreateCustomerPayload) =>
    api.post<CustomerResponse>("subscriber/customers", payload),

  update: (id: number, payload: Partial<CreateCustomerPayload>) =>
    api.put<CustomerResponse>(`subscriber/customers/${id}`, payload),

  archive: (id: number) =>
    api.delete<{ message: string }>(`subscriber/customers/${id}`),
};
