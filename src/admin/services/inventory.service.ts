import { api } from "@/shared/services/api";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface InventoryCategory {
  id: number;
  name: string;
  name_ar: string;
  slug: string;
}

export interface InventoryBrand {
  id: number;
  name: string;
}

export interface InventoryAttributes {
  color?: string;
  shape?: string;
  bridge?: number;
  gender?: string;
  size_a?: number;
  temple?: number;
  material?: string;
  [key: string]: unknown;
}

export interface BranchStock {
  branch_id: number;
  qty: number;
  avg_cost: number;
}

export interface InventoryProduct {
  id: number;
  sku: string;
  barcode: string | null;
  category_id: number;
  category: InventoryCategory;
  brand: InventoryBrand;
  brand_id: number;
  name: string;
  attributes: InventoryAttributes;
  cost: number;
  price: number;
  currency: string;
  vat_category: string;
  track_stock: boolean;
  made_to_order: boolean;
  min_stock: number;
  is_active: boolean;
  stock_by_branch: BranchStock[];
  total_qty: number;
  created_at: string;
  updated_at: string;
}

export interface InventoryBranch {
  id: number;
  code: string;
  name: string;
}

export interface InventorySummary {
  /** بالهللة */
  inventory_cost_value: number;
  active_products: number;
  low_stock_products: number;
}

export interface InventoryListParams {
  q?: string;
  low?: number;
  branch_id?: number;
  page?: number;
}

export interface InventoryListResponse {
  message: string;
  data: {
    summary: InventorySummary;
    branches: InventoryBranch[];
    products: InventoryProduct[];
  };
  meta: {
    current_page: number;
    per_page: number;
    total: number;
    last_page: number;
  };
}

// ─── Product Create / Update ──────────────────────────────────────────────────

export interface ProductPayload {
  category_id: number;
  brand_id?: number | null;
  name: string;
  sku: string;
  barcode?: string | null;
  price: number;        // بالهللة
  cost?: number | null; // بالهللة
  vat_category?: string;
  track_stock?: boolean;
  min_stock?: number;
  attributes?: Record<string, unknown>;
  images?: string[];
  opening_stock?: { branch_id: number; qty: number }[];
}

export interface ProductResponse {
  message: string;
  data: { product: InventoryProduct };
}

// ─── Service ──────────────────────────────────────────────────────────────────

export const inventoryService = {
  /** GET /subscriber/products/:id */
  get: (id: number) =>
    api.get<ProductResponse>(`subscriber/products/${id}`),

  /** GET /subscriber/inventory */
  list: (params?: InventoryListParams) => {
    const query = new URLSearchParams();
    if (params?.q) query.set("q", params.q);
    if (params?.low) query.set("low", String(params.low));
    if (params?.branch_id) query.set("branch_id", String(params.branch_id));
    if (params?.page && params.page > 1) query.set("page", String(params.page));
    const qs = query.toString();
    return api.get<InventoryListResponse>(
      `subscriber/inventory${qs ? `?${qs}` : ""}`
    );
  },

  /** GET /subscriber/products — all products regardless of stock */
  products: (params?: { q?: string; category?: string; page?: number; branch_id?: number }) => {
    const query = new URLSearchParams();
    if (params?.q)        query.set("q",        params.q);
    if (params?.category) query.set("category", params.category);
    if (params?.page && params.page > 1) query.set("page", String(params.page));
    if (params?.branch_id) query.set("branch_id", String(params.branch_id));
    const qs = query.toString();
    return api.get<{ message: string; data: { products: InventoryProduct[] } }>(
      `subscriber/products${qs ? `?${qs}` : ""}`
    );
  },

  /** POST /subscriber/products */
  create: (payload: ProductPayload) =>
    api.post<ProductResponse>("subscriber/products", payload),

  /** PUT /subscriber/products/:id */
  update: (id: number, payload: Partial<ProductPayload>) =>
    api.put<ProductResponse>(`subscriber/products/${id}`, payload),

  /** DELETE /subscriber/products/:id */
  remove: (id: number) =>
    api.delete<{ message: string }>(`subscriber/products/${id}`),

  /** GET /subscriber/products/generate-sku?category=frame&brand_id=5 */
  generateSku: (params: { category: string; brand_id?: number }) => {
    const qs = new URLSearchParams();
    qs.set("category", params.category);
    if (params.brand_id) qs.set("brand_id", String(params.brand_id));
    return api.get<{ message: string; data: { sku: string } }>(
      `subscriber/products/generate-sku?${qs.toString()}`
    );
  },
};
