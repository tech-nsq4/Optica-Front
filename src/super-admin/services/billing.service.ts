import { api } from "@/shared/services/api";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface BillingSummary {
  collected_this_month:  { amount: number; due_amount: number; currency: string };
  pending_renewals:      { amount: number; subscribers_count: number; window_days: number; currency: string };
  failed_payments_count: number;
  credits_granted:       { amount: number; currency: string };
}

export interface SubscriptionInvoice {
  id: number;
  subscriber_name?: string;
  period?: string;
  amount_before_tax?: number;
  amount?: number;
  payment_method?: string;
  status: string;
  created_at: string;
}

export interface FailedPayment {
  id: number;
  subscriber_name?: string;
  amount?: number;
  reason?: string;
  attempts_count?: number;
  status: string;
}

export interface Coupon {
  id: number;
  code: string;
  discount_type: "percent" | "fixed";
  discount_value: number;
  duration: string;
  usage_limit: number;
  used_count: number;
  starts_at: string;
  ends_at: string | null;
  is_active: boolean;
}

export interface BillingResponse      { message: string; data: BillingSummary }
export interface InvoicesResponse     { message: string; data: { invoices: SubscriptionInvoice[] }; meta: { total: number; current_page: number; per_page: number; last_page: number } }
export interface FailedPaymentsResponse { message: string; data: { failed_payments: FailedPayment[] } }
export interface CouponsResponse      { message: string; data: { coupons: Coupon[] } }
export interface CouponResponse       { message: string; data: { coupon: Coupon } }

// ─── Service ──────────────────────────────────────────────────────────────────

export const billingService = {
  summary: () =>
    api.get<BillingResponse>("admin/billing"),

  invoices: (page = 1, perPage = 25) =>
    api.get<InvoicesResponse>(`admin/billing/invoices?per_page=${perPage}&page=${page}`),

  failedPayments: () =>
    api.get<FailedPaymentsResponse>("admin/billing/failed-payments"),

  retryInvoice: (id: number) =>
    api.post<{ message: string }>(`admin/billing/invoices/${id}/retry`, {}),

  paymentLink: (id: number) =>
    api.post<{ message: string; data: { url: string } }>(`admin/billing/invoices/${id}/payment-link`, {}),

  coupons: () =>
    api.get<CouponsResponse>("admin/coupons"),

  createCoupon: (body: Record<string, unknown>) =>
    api.post<CouponResponse>("admin/coupons", body),
};
