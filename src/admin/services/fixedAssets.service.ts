import { api } from "@/shared/services/api";

export type FixedAssetStatus = "active" | "fully_depreciated" | "disposed" | "voided";
export type FixedAssetAcquisitionType = "purchase" | "existing";
export type FixedAssetPaymentAccount = "cash" | "bank";

export interface FixedAssetDisposal {
  id?: number;
  disposed_at: string;
  proceeds: number;
  vat: number;
  account: FixedAssetPaymentAccount | null;
  reason: string | null;
  gain_loss: number;
  [key: string]: unknown;
}

export interface FixedAsset {
  id: number;
  branch_id: number;
  branch: { id: number; code: string; name: string };
  name: string;
  category: string | null;
  acquisition_type: FixedAssetAcquisitionType;
  acquisition_type_label?: string;
  acquired_at: string;
  cost: number;
  vat: number;
  salvage_value: number;
  useful_life_months: number;
  monthly_depreciation: number;
  opening_depreciation: number;
  accumulated_depreciation: number;
  book_value: number;
  status: FixedAssetStatus;
  payment_account: FixedAssetPaymentAccount | null;
  reference: string | null;
  notes: string | null;
  created_by: { id: number; name: string };
  created_at: string;
  disposal: FixedAssetDisposal | null;
  voided_at: string | null;
  void_reason: string | null;
  voided_by: { id: number; name: string } | null;
}

export interface FixedAssetsResponse {
  message: string;
  data: {
    assets: FixedAsset[];
    totals: { cost: number; accumulated_depreciation: number; book_value: number };
    depreciated_through: string | null;
  };
}

export interface FixedAssetResponse {
  message: string;
  data: { asset: FixedAsset };
}

export interface CreateFixedAssetPayload {
  branch_id: number;
  name: string;
  category?: string;
  acquisition_type: FixedAssetAcquisitionType;
  acquired_at: string;
  cost: number;
  vat?: number;
  salvage_value?: number;
  useful_life_months: number;
  opening_depreciation?: number;
  payment_account?: FixedAssetPaymentAccount;
  reference?: string;
  notes?: string;
}

export interface FixedAssetReasonPayload { reason: string }
export interface DisposeFixedAssetPayload {
  disposed_at: string;
  proceeds?: number;
  vat?: number;
  account?: FixedAssetPaymentAccount;
  reason?: string;
}

export interface FixedAssetDepreciationLine {
  fixed_asset_id: number;
  name: string;
  branch_id: number;
  monthly: number;
  amount: number;
}
export interface FixedAssetDepreciationPreviewResponse {
  message?: string;
  data: {
    month: string;
    period_to: string;
    lines: FixedAssetDepreciationLine[];
    branches: Array<{ branch_id: number; amount: number }>;
    total: number;
  };
}
export interface FixedAssetDepreciationRun {
  id: number;
  month: string;
  period_to: string;
  status: "recorded" | "cancelled";
  total: number;
  lines: Array<FixedAssetDepreciationLine & { id?: number }>;
  created_at?: string;
  created_by?: { id: number; name: string } | null;
  cancelled_at?: string | null;
  cancelled_by?: { id: number; name: string } | null;
  cancel_reason?: string | null;
}
export interface FixedAssetDepreciationRunsResponse {
  message: string;
  data: { runs: FixedAssetDepreciationRun[]; depreciated_through: string | null };
}
export interface FixedAssetDepreciationRunResponse {
  message: string;
  data: { run: FixedAssetDepreciationRun };
}

function query(params: Record<string, string | number | undefined>) {
  const values = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== "") values.set(key, String(value));
  });
  const text = values.toString();
  return text ? `?${text}` : "";
}

const base = "subscriber/fixed-assets";

export const fixedAssetsService = {
  list: (params: { branch_id?: number; status?: FixedAssetStatus } = {}) =>
    api.get<FixedAssetsResponse>(`${base}${query(params)}`),
  create: (payload: CreateFixedAssetPayload) =>
    api.post<FixedAssetResponse>(base, payload),
  void: (id: number, payload: FixedAssetReasonPayload) =>
    api.post<FixedAssetResponse>(`${base}/${id}/void`, payload),
  dispose: (id: number, payload: DisposeFixedAssetPayload) =>
    api.post<FixedAssetResponse>(`${base}/${id}/dispose`, payload),
  cancelDisposal: (id: number, payload: FixedAssetReasonPayload) =>
    api.post<FixedAssetResponse>(`${base}/${id}/cancel-disposal`, payload),
  depreciationRuns: () =>
    api.get<FixedAssetDepreciationRunsResponse>(`${base}/depreciation`),
  previewDepreciation: (month: string) =>
    api.get<FixedAssetDepreciationPreviewResponse>(`${base}/depreciation/preview?month=${encodeURIComponent(month)}`),
  recordDepreciation: (month: string) =>
    api.post<FixedAssetDepreciationRunResponse>(`${base}/depreciation`, { month }),
  cancelDepreciation: (id: number, payload: FixedAssetReasonPayload) =>
    api.post<FixedAssetDepreciationRunResponse>(`${base}/depreciation/${id}/cancel`, payload),
};
