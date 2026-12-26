import { api } from "@/shared/services/api";

export type VatReturnStatus = "closed" | "paid" | "cancelled";
export interface VatReturnBranch {
  branch_id: number;
  code: string;
  name: string;
  output_vat: number;
  input_vat: number;
  net_vat: number;
}
export interface VatReturn {
  id: number;
  period_from: string;
  period_to: string;
  status: VatReturnStatus;
  output_vat: number;
  input_vat: number;
  net_vat: number;
  closed_at: string;
  closed_by: { id: number; name: string } | null;
  paid_at: string | null;
  payment_account: "cash" | "bank" | null;
  payment_reference: string | null;
  paid_by: { id: number; name: string } | null;
  cancelled_at: string | null;
  cancelled_by: { id: number; name: string } | null;
  cancel_reason: string | null;
  branches: VatReturnBranch[];
}
export interface VatReturnsResponse {
  message?: string;
  data: {
    closed_through: string | null;
    next_period_from: string | null;
    returns: VatReturn[];
  };
}
export interface VatReturnPreview {
  period_from: string;
  period_to: string;
  branches: VatReturnBranch[];
  output_vat: number;
  input_vat: number;
  net_vat: number;
}
export interface VatReturnPreviewResponse {
  message?: string;
  data: VatReturnPreview;
}
export interface VatReturnMutationResponse {
  message: string;
  data: { vat_return: VatReturn };
}
export interface PayVatReturnPayload {
  account: "cash" | "bank";
  paid_at: string;
  reference?: string;
}

const base = "subscriber/journal/vat-returns";
export const vatReturnsService = {
  list: () => api.get<VatReturnsResponse>(base),
  preview: (periodTo: string) =>
    api.get<VatReturnPreviewResponse>(
      `${base}/preview?period_to=${encodeURIComponent(periodTo)}`,
    ),
  close: (periodTo: string) =>
    api.post<VatReturnMutationResponse>(base, { period_to: periodTo }),
  pay: (id: number, payload: PayVatReturnPayload) =>
    api.post<VatReturnMutationResponse>(`${base}/${id}/pay`, payload),
  cancel: (id: number, reason: string) =>
    api.post<VatReturnMutationResponse>(`${base}/${id}/cancel`, { reason }),
};
