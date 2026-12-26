import { api } from "@/shared/services/api";

export interface PayrollPreviewLine {
  user_id: number;
  name: string;
  employee_no: string | null;
  commission_rate: number | null;
  salary: number;
  commission: number;
  advance_balance: number;
  advance_deduction: number;
  net: number;
}

export interface PayrollPreviewResponse {
  data: {
    branch_id: number;
    month: string;
    period_from: string;
    period_to: string;
    lines: PayrollPreviewLine[];
    totals: { salary: number; commission: number; advance_deduction: number; net: number };
  };
}

export interface PayrollRecord {
  id: number;
  branch_id: number;
  branch: { id: number; code: string; name: string };
  month: string;
  period_from: string;
  period_to: string;
  commission_through: string | null;
  status: "accrued" | "paid" | "cancelled";
  total_salary: number;
  total_commission: number;
  total_deduction: number;
  total_net: number;
  created_by: { id: number; name: string };
  created_at: string;
  paid_at: string | null;
  payment_account: string | null;
  payment_reference: string | null;
  paid_by: { id: number; name: string } | null;
  cancelled_at: string | null;
  cancelled_by: { id: number; name: string } | null;
  cancel_reason: string | null;
  lines: Array<{
    user_id: number;
    name: string;
    employee_no: string | null;
    salary: number;
    commission: number;
    advance_deduction: number;
    net: number;
  }>;
}

export interface PayrollResponse {
  data: { payroll: PayrollRecord };
}

export interface PayrollListResponse {
  message: string;
  data: { payrolls: PayrollRecord[] };
}

export interface PayrollListParams { branch_id?: number; year?: number }
export interface PayrollPreviewParams { branch_id: number; month: string }
export interface CreatePayrollPayload {
  branch_id: number;
  month: string;
  lines?: Array<{ user_id: number; salary?: number; advance_deduction?: number }>;
}
export interface PayPayrollPayload { account: "cash" | "bank"; paid_at: string; reference?: string }
export interface PayrollReasonPayload { reason?: string }
export interface VoidAdvancePayload { reason: string }
export interface AdvanceListParams { branch_id?: number; user_id?: number }
export interface CreateAdvancePayload {
  branch_id: number;
  user_id: number;
  advance_date: string;
  amount: number;
  account: "cash" | "bank";
  notes?: string;
}

export interface EmployeeAdvance {
  id: number;
  branch_id: number;
  branch: { id: number; code: string; name: string };
  user_id: number;
  employee: { id: number; name: string };
  advance_date: string;
  amount: number;
  account: "cash" | "bank";
  notes: string | null;
  voided: boolean;
  void_reason: string | null;
  voided_at: string | null;
  voided_by: { id: number; name: string } | null;
  created_by: { id: number; name: string };
  created_at: string;
}

export interface AdvancesResponse {
  data: {
    balances: Array<{
      user_id: number; name: string; branch_id: number;
      branch: { id: number; code: string; name: string };
      advanced: number; deducted: number; balance: number;
    }>;
    advances: EmployeeAdvance[];
  };
}

function query(params: object) {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && typeof value !== "string" && typeof value !== "number") return;
    if (value !== undefined && value !== "") search.set(key, String(value));
  });
  const result = search.toString();
  return result ? `?${result}` : "";
}

export const payrollService = {
  list: (params: PayrollListParams) =>
    api.get<PayrollListResponse>(`subscriber/payroll${query(params)}`),
  preview: (params: PayrollPreviewParams) =>
    api.get<PayrollPreviewResponse>(`subscriber/payroll/preview${query(params)}`),
  create: (payload: CreatePayrollPayload) =>
    api.post<PayrollResponse>("subscriber/payroll", payload),
  pay: (id: number, payload: PayPayrollPayload) =>
    api.post<PayrollResponse>(`subscriber/payroll/${id}/pay`, payload),
  cancel: (id: number, payload: PayrollReasonPayload) =>
    api.post<PayrollResponse>(`subscriber/payroll/${id}/cancel`, payload),
  advances: (params: AdvanceListParams) =>
    api.get<AdvancesResponse>(`subscriber/payroll/advances${query(params)}`),
  createAdvance: (payload: CreateAdvancePayload) =>
    api.post<unknown>("subscriber/payroll/advances", payload),
  voidAdvance: (id: number, payload: VoidAdvancePayload) =>
    api.post<unknown>(`subscriber/payroll/advances/${id}/void`, payload),
};
