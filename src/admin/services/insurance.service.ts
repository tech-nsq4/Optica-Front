/**
 * Insurance Service
 * API calls for NPHIES insurance module
 * Based on NPHIES_INSURANCE_FOR_REACT.md
 */

import { api } from "@/shared/services/api";
import type {
  EligibilityRequest,
  EligibilityResponse,
  ClaimsResponse,
  ClaimsFilters,
  SubmitClaimResponse,
  SubmitDraftsResponse,
  RecordPaymentRequest,
  RecordPaymentResponse,
  WriteOffResponse,
  InsuranceReceivablesResponse,
} from "./insurance.types";

// ─── Helper: تحويل هللة ↔ ريال ───────────────────────────────────────────────

/**
 * تحويل من هللة إلى ريال
 * @param halalas المبلغ بالهللة
 * @returns المبلغ بالريال (عدد عشري)
 */
export function halalasToRiyals(halalas: number | null | undefined): number {
  if (halalas == null) return 0;
  return halalas / 100;
}

/**
 * تحويل من ريال إلى هللة
 * @param riyals المبلغ بالريال
 * @returns المبلغ بالهللة (عدد صحيح)
 */
export function riyalsToHalalas(riyals: number | null | undefined): number {
  if (riyals == null) return 0;
  return Math.round(riyals * 100);
}

/**
 * تنسيق المبلغ بالريال مع رمز العملة
 * @param halalas المبلغ بالهللة
 * @returns نص منسق مثل "40.00 ر.س"
 */
export function formatAmount(halalas: number | null | undefined): string {
  const riyals = halalasToRiyals(halalas);
  return `${riyals.toFixed(2)} ر.س`;
}

// ─── API Service ────────────────────────────────────────────────────────────

export const insuranceService = {
  getReceivables: (filters?: { insurer_id?: number; branch_id?: number }) => {
    const params = new URLSearchParams();
    if (filters?.insurer_id != null)
      params.set("insurer_id", String(filters.insurer_id));
    if (filters?.branch_id != null)
      params.set("branch_id", String(filters.branch_id));
    const query = params.toString();
    return api.get<InsuranceReceivablesResponse>(
      `subscriber/insurance/receivables${query ? `?${query}` : ""}`,
    );
  },

  /**
   * التحقق من أهلية عميل (عام)
   * Permission: insurance.eligibility
   */
  checkEligibility: (payload: EligibilityRequest) =>
    api.post<EligibilityResponse>("subscriber/insurance/eligibility", payload),

  /**
   * التحقق من أهلية عميل من صفحة العميل
   * Permission: insurance.eligibility
   * @param customerId معرف العميل
   */
  checkCustomerEligibility: (customerId: number) =>
    api.post<EligibilityResponse>(
      `subscriber/customers/${customerId}/eligibility`,
      {},
    ),

  /**
   * جلب قائمة المطالبات مع فلتر اختياري
   * Permission: insurance.view
   */
  getClaims: (filters?: ClaimsFilters) => {
    const params = new URLSearchParams();

    if (filters?.status) {
      params.append("status", filters.status);
    }

    if (filters?.insurer) {
      params.append("insurer", String(filters.insurer));
    }

    const queryString = params.toString();
    const url = queryString
      ? `subscriber/insurance/claims?${queryString}`
      : "subscriber/insurance/claims";

    return api.get<ClaimsResponse>(url);
  },

  /**
   * إرسال مطالبة واحدة
   * Permission: insurance.submit
   * @param claimId معرف المطالبة (claim.id من القائمة، ليس رقم الفاتورة)
   */
  submitClaim: (claimId: number) =>
    api.post<SubmitClaimResponse>(
      `subscriber/insurance/claims/${claimId}/submit`,
      {},
    ),

  /**
   * إرسال كل المسودات دفعة واحدة
   * Permission: insurance.submit
   */
  submitDrafts: () =>
    api.post<SubmitDraftsResponse>(
      "subscriber/insurance/claims/submit-drafts",
      {},
    ),

  /**
   * تسجيل سداد من شركة التأمين
   * Permission: insurance.payment
   * @param claimId معرف المطالبة
   * @param payload بيانات السداد (amount بالهللة)
   */
  recordPayment: (claimId: number, payload: RecordPaymentRequest) =>
    api.post<RecordPaymentResponse>(
      `subscriber/insurance/claims/${claimId}/payment`,
      payload,
    ),

  /**
   * تحويل المبلغ على العميل (رفض / جزئي)
   * Permission: insurance.payment
   * @param claimId معرف المطالبة
   */
  writeOff: (claimId: number) =>
    api.post<WriteOffResponse>(
      `subscriber/insurance/claims/${claimId}/write-off`,
      {},
    ),
};
