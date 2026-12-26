/**
 * Insurance Module Types
 * Based on NPHIES_INSURANCE_FOR_REACT.md
 */

// ─── Customer Insurance Info ────────────────────────────────────────────────

export interface CustomerInsuranceData {
  insurer_id: number | null;
  policy_no: string | null;
  member_no: string | null;
  class: string | null;
  optical_cap: number | null; // بالهللة
  starts_at: string | null; // YYYY-MM-DD
  expires_at: string | null; // YYYY-MM-DD
}

// ─── Eligibility ────────────────────────────────────────────────────────────

export interface EligibilityRequest {
  customer_id: number;
  branch_id: number;
}

export type EligibilityStatus =
  | "eligible"
  | "inactive"
  | "not_found"
  | "unavailable";

export interface EligibilityPolicy {
  label: string;
  reference: string;
}

export interface EligibilityData {
  status: EligibilityStatus;
  request_id: string;
  policies: EligibilityPolicy[];
}

export interface EligibilityResponse {
  message: string;
  data: {
    eligibility: EligibilityData;
    claim: {
      id: number;
      type: string;
      status: string;
    };
  };
}

// ─── Claim (المطالبة) ───────────────────────────────────────────────────────

export type ClaimType = "claim" | "eligibility";

export type ClaimStatus =
  | "draft"
  | "submitted"
  | "approved"
  | "partially_approved"
  | "rejected"
  | "paid";

export interface ClaimCustomer {
  id: number;
  name: string;
  phone: string;
}

export interface ClaimInsurer {
  id: number;
  name: string;
  nphies_payer_id: string | null;
}

export interface ClaimInvoice {
  id: number;
  number: string;
}

export interface ClaimBranch {
  id: number;
  code: string;
  name: string;
}

export interface Claim {
  id: number;
  uuid: string;
  number: string;
  type: ClaimType;
  type_label: string;
  status: ClaimStatus;
  status_label: string;
  amount: number; // بالهللة
  approved_amount: number | null; // بالهللة
  gateway_ref: string | null;
  rejection_reason: string | null;
  currency: string;
  customer: ClaimCustomer;
  insurer: ClaimInsurer;
  invoice: ClaimInvoice | null;
  branch: ClaimBranch;
  created_at: string;
  updated_at: string;
}

export interface ClaimsFilters {
  status?: ClaimStatus | "";
  insurer?: number | "";
}

export interface ClaimsResponse {
  message: string;
  data: {
    claims: Claim[];
  };
}

// ─── Submit Claim ───────────────────────────────────────────────────────────

export interface SubmitClaimResponse {
  message: string;
  data: {
    claim: Claim;
  };
}

export interface SubmitDraftsResponse {
  message: string;
  data: {
    submitted: number;
    failed: number;
    claims: Claim[];
  };
}

// ─── Payment ────────────────────────────────────────────────────────────────

export interface RecordPaymentRequest {
  amount: number;
  reference?: string;
  paid_at: string;
}

export interface RecordPaymentResponse {
  message: string;
  data: {
    claim: Claim;
    payment: {
      id: number;
      amount: number;
      reference: string | null;
      paid_at: string;
    };
  };
}

// ─── Write-off ──────────────────────────────────────────────────────────────

export interface WriteOffResponse {
  message: string;
  data: {
    claim: Claim;
    invoice: {
      id: number;
      number: string;
      total: number;
      customer_due: number;
    };
  };
}

export type InsuranceReceivableBucket =
  | "0_30"
  | "31_60"
  | "61_90"
  | "91_120"
  | "over_120";

export interface InsuranceReceivableBuckets {
  "0_30": number;
  "31_60": number;
  "61_90": number;
  "91_120": number;
  over_120: number;
}

export interface InsuranceReceivableClaim {
  id: number;
  number: string;
  status: ClaimStatus;
  submitted_at: string | null;
  approved_amount: number | null;
  can_collect: boolean;
  can_write_off: boolean;
}

export interface InsuranceReceivableInvoice {
  invoice_id: number;
  invoice_number: string;
  issued_on: string;
  invoice_total: number;
  branch: { id: number; name: string };
  customer: { id: number; name: string };
  insurer: { id: number | null; name: string };
  claim: InsuranceReceivableClaim | null;
  amount: number;
  age_days: number;
  bucket: InsuranceReceivableBucket;
}

export interface InsuranceReceivablesResponse {
  message: string;
  data: {
    as_of: string;
    totals: {
      invoices: number;
      amount: number;
      buckets: InsuranceReceivableBuckets;
    };
    insurers: Array<{
      insurer_id: number | null;
      name: string;
      invoices: number;
      amount: number;
      buckets: InsuranceReceivableBuckets;
      oldest_days: number | null;
    }>;
    invoices: InsuranceReceivableInvoice[];
  };
}
