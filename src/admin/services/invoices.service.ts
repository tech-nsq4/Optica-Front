import { api } from "@/shared/services/api";

// ─── Types ────────────────────────────────────────────────────────────────────

export type InvoiceType = "sale" | "return";
export type PaymentStatus = "paid" | "partial" | "unpaid" | "refunded";
export type ZatcaStatus = "pending" | "reported" | "cleared" | "rejected";
export type InvoiceSubtype = "simplified" | "standard";

export interface InvoiceBranch {
  id: number;
  code: string;
  name: string;
}

export interface InvoiceCustomer {
  id: number;
  name: string;
  phone?: string | null;
  vat_number?: string | null;
}

export interface InvoiceLine {
  id: number;
  product_id: number;
  sku: string;
  name: string;
  qty: number;
  unit_price: number;
  discount: number;
  taxable: number;
  vat_category: string;
  vat_rate: number;
  vat: number;
  total: number;
}

export interface InvoicePayment {
  id: number;
  method: string;
  amount: number;
  reference: string | null;
  status: string;
  meta: unknown;
}

export interface SellerSnapshot {
  name: string;
  vat_number: string | null;
  branch_code: string;
  branch_name: string;
}

export interface InvoiceCashier {
  id: number;
  name: string;
}

// ─── List item (from /invoices list) ─────────────────────────────────────────

export interface InvoiceListItem {
  id: number;
  uuid: string;
  number: string;
  type: InvoiceType;
  subtype: InvoiceSubtype;
  original_invoice_id: number | null;
  idempotency_key: string;
  branch_id: number;
  branch: InvoiceBranch;
  customer_id: number | null;
  customer: InvoiceCustomer | null;
  salesperson_id?: number | null;
  salesperson?: { id: number; name: string } | null;
  commission_rate?: number | null;
  commission_amount?: number;
  prescription_id: number | null;
  gross: number;
  discount: number;
  taxable: number;
  vat: number;
  total: number;
  insurance_share: number;
  amount_due: number;
  paid: number;
  balance_due: number;
  payment_status: PaymentStatus;
  return_reason: string | null;
  return_note: string | null;
  zatca_status: ZatcaStatus;
  currency: string;
  issued_at: string;
  order: unknown | null;
  created_at: string;
}

// ─── Full invoice (from /invoices/:id) ───────────────────────────────────────

export interface Invoice extends InvoiceListItem {
  original_invoice: InvoiceListItem | null;
  seller_snapshot: SellerSnapshot;
  buyer_snapshot: unknown | null;
  cashier: InvoiceCashier;
  lines: InvoiceLine[];
  payments: InvoicePayment[];
}

// ─── Return context (from /invoices/:id/return) ──────────────────────────────

export interface ReturnLine {
  invoice_line_id: number;
  product_id: number;
  sku: string;
  name: string;
  sold_qty: number;
  returned_qty: number;
  remaining_qty: number;
  unit_price: number;
  unit_taxable: number;
  unit_vat: number;
  unit_total: number;
  vat_rate: number;
  made_to_order: boolean;
  track_stock: boolean;
  returnable: boolean;
}

export interface ReturnContext {
  invoice: Invoice;
  lines: ReturnLine[];
  already_refunded: number;
  paid: number;
  insurance_share: number;
  requires_approval_above: number;
}

// ─── Page totals ──────────────────────────────────────────────────────────────

export interface PageTotals {
  taxable: number;
  vat: number;
  total: number;
}

// ─── API Responses ────────────────────────────────────────────────────────────

export interface InvoicesListResponse {
  message: string;
  data: {
    invoices: InvoiceListItem[];
    page_totals: PageTotals;
  };
  meta: {
    current_page: number;
    per_page: number;
    total: number;
    last_page: number;
  };
}

export interface InvoiceDetailResponse {
  message: string;
  data: { invoice: Invoice };
}

export interface ReturnContextResponse {
  message: string;
  data: ReturnContext;
}

export interface CreditNotesResponse {
  message: string;
  data: { invoices: InvoiceListItem[] };
  meta: {
    current_page: number;
    per_page: number;
    total: number;
    last_page: number;
  };
}

// ─── Query params ─────────────────────────────────────────────────────────────

export interface InvoicesListParams {
  type?: "sale" | "return";
  page?: number;
  per_page?: number;
  q?: string;
  branch_id?: number;
  payment_status?: PaymentStatus;
  zatca_status?: ZatcaStatus;
  date_from?: string;
  date_to?: string;
}

// ─── Service ──────────────────────────────────────────────────────────────────

function buildQuery(params: Record<string, unknown>): string {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== "") qs.set(k, String(v));
  });
  const str = qs.toString();
  return str ? `?${str}` : "";
}

export const invoicesService = {
  list: (params: InvoicesListParams = {}) =>
    api.get<InvoicesListResponse>(
      `subscriber/invoices${buildQuery(params as Record<string, unknown>)}`
    ),

  get: (invoiceId: number | string) =>
    api.get<InvoiceDetailResponse>(`subscriber/invoices/${invoiceId}`),

  getReturnContext: (invoiceId: number | string) =>
    api.get<ReturnContextResponse>(`subscriber/invoices/${invoiceId}/return`),

  getCreditNotes: (invoiceId: number | string) =>
    api.get<CreditNotesResponse>(`subscriber/invoices/${invoiceId}/credit-notes`),
};
