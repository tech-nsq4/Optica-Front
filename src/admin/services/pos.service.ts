import { api } from "@/shared/services/api";
import { todayBusinessDateKey } from "@/shared/utils/date";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface POSProductCategory {
  id: number;
  slug: string;
  name: string;
  name_ar: string;
}

export interface POSProductBrand {
  id: number;
  name: string;
}

export interface POSProduct {
  id: number;
  sku: string;
  barcode: string;
  name: string;
  price: number; // in halalas (cents) — divide by 100 for SAR
  currency: string;
  track_stock: boolean;
  made_to_order: boolean;
  attributes: Record<string, string | number | null>;
  category: POSProductCategory;
  brand: POSProductBrand | null;
  branch_qty: number;
}

export interface POSProductsResponse {
  message: string;
  data: { products: POSProduct[] };
}

export interface POSCustomer {
  id: number;
  name: string;
  phone: string;
  national_id?: string | null;
  is_business: boolean;
  insurance: {
    insurer_id: number;
    company: string;
    policy_no: string;
    member_no: string;
    tier: string; // class
    ceiling: number; // optical_cap (بالهللة)
    used_this_year: number; // كم استهلك من السقف (بالهللة)
    starts_at: string | null; // تاريخ بداية الوثيقة
    expiry_date: string; // expires_at
    is_active: boolean;
  } | null;
  has_prescription: boolean;
}

export interface POSCustomersResponse {
  message: string;
  data: { customers: POSCustomer[] };
}

// ─── Sale ─────────────────────────────────────────────────────────────────────

export interface SaleLine {
  product_id: number;
  qty: number;
  discount?: number;
}

export interface SalePayment {
  method: "cash" | "card" | "transfer";
  amount: number;
  reference?: string;
  meta?: { provider?: string };
}

export type FrameSource = "store" | "customer";
export type DepositPct = 25 | 50 | 75 | 100;

export interface LabOrder {
  lab_id: number;
  due_at: string;
  deposit_pct: DepositPct;
  prescription_id?: number | null;
  lens_type_id?: number | null;
  coating_ids?: number[];
  tint?: string | null;
  pd_right?: number | null;
  pd_left?: number | null;
  seg_height_right?: number | null;
  seg_height_left?: number | null;
  frame_source?: FrameSource | null;
  lab_note?: string | null;
  lab_ref?: string | null;
}

/**
 * قيم فورم طلب التصنيع زي ما هي في الواجهة (نصوص للقياسات).
 * بتتحفظ جوه payload السلة المعلّقة وترجع عند الاسترجاع.
 */
export interface LabOrderFormSnapshot {
  made_to_order: boolean;
  prescription_id: number | null;
  lab_id: number | null;
  due_at: string;
  deposit_pct: DepositPct;
  lens_type_id: number | null;
  coating_ids: number[];
  tint: string;
  pd_right: string;
  pd_left: string;
  seg_height_right: string;
  seg_height_left: string;
  frame_source: FrameSource;
  lab_note: string;
}

export interface SalePayload {
  branch_id: number;
  customer_id?: number | null;
  prescription_id?: number | null;
  invoice_type?: "b2c" | "b2b";
  tax_treatment?: string;
  lines: SaleLine[];
  discount?: number;
  insurance_share?: number;
  salesperson_id?: number | null;
  payments: SalePayment[];
  order?: LabOrder | null;
  idempotency_key: string;
}

export interface SaleResponse {
  message: string;
  data: { invoice: Record<string, unknown> };
}

// ─── Labs ─────────────────────────────────────────────────────────────────────

export interface Lab {
  id: number;
  name: string;
  name_ar: string;
  contact_phone?: string;
}

export interface LabsResponse {
  message: string;
  data: { labs: Lab[] };
}

// ─── Holds ────────────────────────────────────────────────────────────────────

export interface SaleHold {
  id: number;
  branch_id: number;
  label: string;
  payload: {
    customer_id: number | null;
    lines: { product_id: number; qty: number }[];
    discount: number;
    insurance_share: number;
    salesperson_id?: number | null;
    order?: LabOrderFormSnapshot | null;
  };
  created_at: string;
  updated_at: string;
}

export interface SaleHoldsResponse {
  message: string;
  data: { holds: SaleHold[] };
}

export interface SaleHoldResponse {
  message: string;
  data: { hold: SaleHold };
}

export interface CreateHoldPayload {
  branch_id: number;
  label: string;
  payload: {
    customer_id: number | null;
    lines: { product_id: number; qty: number }[];
    discount: number;
    insurance_share: number;
    salesperson_id?: number | null;
    order?: LabOrderFormSnapshot | null;
  };
}

// ─── Sellers ──────────────────────────────────────────────────────────────────

export interface PosSeller {
  id: number;
  name: string;
  title: string | null;
  role: string | null;
  is_current_user: boolean;
}

export interface PosSellerResponse {
  message: string;
  data: {
    branch_id: number;
    default_salesperson_id: number;
    sellers: PosSeller[];
  };
}

// ─── Mappers ──────────────────────────────────────────────────────────────────
// بتوحّد أسماء الحقول سواء الباك رجّعها بالشكل الجاهز (company, tier, ...)
// أو بشكل جدول العملاء (insurer, class, expires_at, optical_cap, ...)

/* eslint-disable @typescript-eslint/no-explicit-any */
function mapInsurance(raw: any): POSCustomer["insurance"] {
  if (!raw) return null;

  const expiry: string = (raw.expiry_date ?? raw.expires_at ?? "").split("T")[0];
  const startsAt: string | null = raw.starts_at ? String(raw.starts_at).split("T")[0] : null;

  // تاريخ اليوم بتوقيت الرياض (YYYY-MM-DD) — نفس تعريف السيرفر لسريان الوثيقة
  const today = todayBusinessDateKey();

  // الوثيقة بدون تاريخ انتهاء تعتبر غير سارية (زي الباك)
  const notExpired = !!expiry && expiry >= today;
  const started = !startsAt || startsAt <= today;
  const computedActive = notExpired && started;

  return {
    insurer_id: raw.insurer_id ?? raw.insurer?.id ?? 0,
    company: raw.company ?? raw.insurer?.name_ar ?? raw.insurer?.name ?? raw.insurer_name ?? "",
    policy_no: raw.policy_no ?? "",
    member_no: raw.member_no ?? "",
    tier: raw.tier ?? raw.class ?? "",
    ceiling: Number(raw.ceiling ?? raw.optical_cap ?? 0),
    used_this_year: Number(raw.used_this_year ?? 0),
    starts_at: startsAt,
    expiry_date: expiry,
    // حكم الباك (is_valid) له الأولوية عشان الشاشة تتفق معاه دايمًا
    is_active: raw.is_valid ?? raw.is_active ?? computedActive,
  };
}

function mapCustomer(raw: any): POSCustomer {
  return {
    ...raw,
    insurance: mapInsurance(raw.insurance),
  };
}
/* eslint-enable @typescript-eslint/no-explicit-any */

// ─── Service ──────────────────────────────────────────────────────────────────

export const posService = {
  /** GET /subscriber/pos/products */
  products: (params: { branch_id: number; q?: string; category?: string }) => {
    const qs = new URLSearchParams();
    qs.set("branch_id", String(params.branch_id));
    if (params.q) qs.set("q", params.q);
    if (params.category) qs.set("category", params.category);
    return api.get<POSProductsResponse>(`subscriber/pos/products?${qs.toString()}`);
  },

  /** GET /subscriber/pos/customers */
  customers: async (q: string): Promise<POSCustomersResponse> => {
    const qs = new URLSearchParams({ q });
    const res = await api.get<POSCustomersResponse>(
      `subscriber/pos/customers?${qs.toString()}`
    );
    return {
      ...res,
      data: {
        ...res.data,
        customers: (res.data?.customers ?? []).map(mapCustomer),
      },
    };
  },

  /** GET /subscriber/labs */
  labs: () => api.get<LabsResponse>("subscriber/labs"),

  /** POST /subscriber/sales */
  createSale: (payload: SalePayload) =>
    api.post<SaleResponse>("subscriber/sales", payload),

  /** GET /subscriber/sales/holds */
  holds: (branch_id: number) =>
    api.get<SaleHoldsResponse>(`subscriber/sales/holds?branch_id=${branch_id}`),

  /** GET /subscriber/pos/sellers */
  sellers: (branch_id?: number) => {
    const qs = branch_id ? `?branch_id=${branch_id}` : "";
    return api.get<PosSellerResponse>(`subscriber/pos/sellers${qs}`);
  },

  /** POST /subscriber/sales/holds */
  createHold: (payload: CreateHoldPayload) =>
    api.post<SaleHoldResponse>("subscriber/sales/holds", payload),

  /** DELETE /subscriber/sales/holds/:id */
  deleteHold: (id: number) =>
    api.delete<{ message: string }>(`subscriber/sales/holds/${id}`),
};
