import { api } from "@/shared/services/api";

// ─── Types ────────────────────────────────────────────────────────────────────

export type PurchaseStatus = "draft" | "unpaid" | "partial" | "paid" | "posted" | "void";
export type PriceMode = "exclusive" | "inclusive";
export type PaymentMethod = "cash" | "transfer";

export interface PurchaseSupplier {
  id: number;
  name: string;
  phone: string;
  email: string | null;
}

export interface PurchaseBranch {
  id: number;
  code: string;
  name: string;
}

export interface PurchaseLine {
  id: number;
  product_id: number;
  sku: string;
  name: string;
  qty: number;
  returned_qty?: number;
  returnable_qty?: number;
  unit_cost: number; // هللات
  subtotal: number;  // هللات
  vat: number;       // هللات
  total: number;     // هللات
}

export type RefundMethod = "cash" | "transfer" | "cheque";

export interface PurchaseReturnLine {
  id: number;
  purchase_line_id: number;
  product_id: number;
  product_name: string;
  sku: string;
  qty: number;
  net: number | null;
  vat: number | null;
  avg_cost: number | null;
}

export interface PurchaseReturn {
  id: number;
  number: string;
  return_date: string;
  purchase: { id: number; number: string; supplier_invoice_no: string | null };
  supplier: { id: number; name: string; vat_number: string | null };
  branch: PurchaseBranch;
  pieces_count: number;
  subtotal: number | null;
  vat: number | null;
  total: number | null;
  stock_cost: number | null;
  refund_amount: number | null;
  refund_method: RefundMethod | null;
  refund_reference: string | null;
  reason: string | null;
  lines: PurchaseReturnLine[];
  created_by: { id: number; name: string };
  created_at: string;
}

export interface PurchasePayment {
  id: number;
  amount: number;    // هللات
  method: PaymentMethod;
  method_label: string;
  reference: string | null;
  paid_at: string;
}

export interface PurchaseInvoice {
  id: number;
  number: string;
  status: PurchaseStatus;
  status_label: string;
  supplier_id: number;
  supplier: PurchaseSupplier;
  branch_id: number;
  branch: PurchaseBranch;
  supplier_invoice_no: string | null;
  invoice_date: string;
  due_date: string | null;
  tax_rate: number;
  price_mode: PriceMode;
  subtotal: number;  // هللات
  discount: number;  // هللات
  taxable: number;   // هللات
  vat: number;       // هللات
  total: number;     // هللات
  paid: number;      // هللات
  balance_due: number; // هللات
  note: string | null;
  posted_at: string | null;
  created_at: string;
  updated_at: string;
  lines?: PurchaseLine[];
  payments?: PurchasePayment[];
  returned?: number | null;
  remaining?: number | null;
  supplier_credit?: number | null;
  returns?: Array<Pick<PurchaseReturn, "id" | "number" | "return_date" | "pieces_count" | "total" | "refund_amount">>;
}

export interface CreatePurchaseReturnPayload {
  return_date?: string;
  reason?: string;
  lines: Array<{ purchase_line_id: number; qty: number }>;
  refund?: { amount: number; method: RefundMethod; reference?: string };
}

export interface PurchaseReturnResponse {
  message: string;
  data: { return: PurchaseReturn; purchase?: PurchaseInvoice };
}

export interface PurchaseReturnsListResponse {
  message: string;
  data: { returns: PurchaseReturn[] };
  meta: { current_page: number; per_page: number; total: number; last_page: number };
}

export interface PurchaseReturnDetailResponse {
  message: string;
  data: { return: PurchaseReturn };
}

export interface PurchaseReturnsListParams {
  supplier_id?: number;
  branch_id?: number | null;
  purchase_invoice_id?: number;
  from?: string;
  to?: string;
  per_page?: number;
  page?: number;
}

export interface PurchaseKPIs {
  month_subtotal: number;   // هللات
  month_vat: number;        // هللات
  due_to_suppliers: number; // هللات
  unpaid_count: number;
  nearest_due: string | null;
}

// ─── API Responses ────────────────────────────────────────────────────────────

export interface PurchasesListResponse {
  message: string;
  data: {
    purchases: PurchaseInvoice[];
    kpis: PurchaseKPIs;
  };
  meta: {
    current_page: number;
    per_page: number;
    total: number;
    last_page: number;
  };
}

export interface PurchaseDetailResponse {
  message: string;
  data: {
    purchase: PurchaseInvoice;
  };
}

// ─── Query params ─────────────────────────────────────────────────────────────

export interface PurchasesListParams {
  status?: PurchaseStatus;
  branch_id?: number;
  q?: string;
  per_page?: number;
  page?: number;
}

// ─── Payloads ─────────────────────────────────────────────────────────────────

export interface PurchaseLinePayload {
  product_id: number;
  qty: number;
  unit_cost: number; // هللات
}

export interface PurchaseLinesParseRow {
  row: number;
  sku: string | null;
  barcode: string | null;
  name: string | null;
  qty: number | null;
  unit_cost: number | null;
  product: { id: number; sku: string; name: string } | null;
  errors: string[];
}

export interface PurchaseLinesParseResponse {
  message: string;
  data: {
    file_name: string;
    rows: PurchaseLinesParseRow[];
    lines: PurchaseLinePayload[];
    summary: {
      total_rows: number;
      valid_rows: number;
      error_rows: number;
      total_qty: number;
      subtotal: number;
    };
  };
}

export interface PurchasePaymentPayload {
  amount: number;    // هللات
  method: PaymentMethod;
  reference?: string | null;
}

export interface CreatePurchasePayload {
  status: "draft" | "posted";
  supplier_id: number;
  branch_id: number;
  supplier_invoice_no?: string | null;
  invoice_date: string; // YYYY-MM-DD
  due_date?: string | null; // YYYY-MM-DD
  tax_rate: number;
  price_mode: PriceMode;
  discount?: number; // هللات
  note?: string | null;
  lines: PurchaseLinePayload[];
  payment?: PurchasePaymentPayload;
}

export interface UpdatePurchasePayload {
  supplier_id?: number;
  branch_id?: number;
  supplier_invoice_no?: string | null;
  invoice_date?: string;
  due_date?: string | null;
  tax_rate?: number;
  price_mode?: PriceMode;
  discount?: number;
  note?: string | null;
  lines?: PurchaseLinePayload[];
}

export interface AddPaymentPayload {
  amount: number;    // هللات
  method: PaymentMethod;
  reference?: string | null;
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

export const purchasesService = {
  /** POST /subscriber/purchases/lines/parse — parses only; it never saves a purchase. */
  parseLinesFile: (file: File) => {
    const body = new FormData();
    body.append("file", file);
    return api.post<PurchaseLinesParseResponse>("subscriber/purchases/lines/parse", body);
  },

  /** GET /subscriber/purchases/lines/template.csv */
  downloadLinesTemplate: () =>
    api.getBlob("subscriber/purchases/lines/template.csv"),

  /**
   * GET /subscriber/purchases
   * Query: status, branch_id, q, per_page
   */
  list: (params: PurchasesListParams = {}) =>
    api.get<PurchasesListResponse>(
      `subscriber/purchases${buildQuery(params as Record<string, unknown>)}`
    ),

  /**
   * GET /subscriber/purchases/:id
   * يرجع فاتورة كاملة مع lines و payments
   */
  get: (id: number) =>
    api.get<PurchaseDetailResponse>(`subscriber/purchases/${id}`),

  /**
   * POST /subscriber/purchases
   * إنشاء فاتورة شراء (draft أو posted)
   */
  create: (payload: CreatePurchasePayload) =>
    api.post<PurchaseDetailResponse>("subscriber/purchases", payload),

  /**
   * PUT /subscriber/purchases/:id
   * تعديل فاتورة (فقط إذا كانت draft)
   */
  update: (id: number, payload: UpdatePurchasePayload) =>
    api.put<PurchaseDetailResponse>(`subscriber/purchases/${id}`, payload),

  /**
   * DELETE /subscriber/purchases/:id
   * حذف فاتورة (فقط إذا كانت draft)
   */
  delete: (id: number) =>
    api.delete<{ message: string }>(`subscriber/purchases/${id}`),

  /**
   * POST /subscriber/purchases/:id/post
   * ترحيل للمخزون وتحديث متوسط التكلفة
   */
  post: (id: number) =>
    api.post<PurchaseDetailResponse>(`subscriber/purchases/${id}/post`, {}),

  /**
   * POST /subscriber/purchases/:id/payments
   * إضافة دفعة للفاتورة
   */
  addPayment: (id: number, payload: AddPaymentPayload) =>
    api.post<PurchaseDetailResponse>(`subscriber/purchases/${id}/payments`, payload),

  createReturn: (purchaseId: number, payload: CreatePurchaseReturnPayload) =>
    api.post<PurchaseReturnResponse>(`subscriber/purchases/${purchaseId}/returns`, payload),

  listReturns: (params: PurchaseReturnsListParams = {}) =>
    api.get<PurchaseReturnsListResponse>(
      `subscriber/purchase-returns${buildQuery(params as Record<string, unknown>)}`,
    ),

  getReturn: (id: number) =>
    api.get<PurchaseReturnDetailResponse>(`subscriber/purchase-returns/${id}`),
};
