import { api } from "@/shared/services/api";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface ReportPeriod {
  preset: "today" | "yesterday" | "week" | "month" | "quarter" | "year" | "custom";
  from: string;
  to: string;
  label: string;
  previous_from: string;
  previous_to: string;
}

export interface SalesKPIs {
  net_sales: number;
  net_sales_change_pct: number | null;
  invoice_count: number;
  credit_note_count: number;
  avg_invoice: number;
  glasses_delivered: number;
  avg_fulfillment_days: number | null;
}

export interface CategorySales {
  category_id: number;
  category_name: string;
  amount: number;
  pct: number;
}

export interface TopProduct {
  sku: string;
  name: string;
  qty: number;
  amount: number;
}

export interface SalesReportResponse {
  message: string;
  data: {
    tab: "sales";
    period: ReportPeriod;
    branch_ids: number[] | null;
    currency: string;
    amounts_unit: "halalas" | "riyals";
    kpis: SalesKPIs;
    by_category: CategorySales[];
    top_products: TopProduct[];
  };
}

export interface VATLine {
  code: string;
  label: string;
  amount: number;
  adjustments: number;
  vat: number;
}

export interface VATReportResponse {
  message: string;
  data: {
    tab: "vat";
    period: ReportPeriod;
    branch_ids: number[] | null;
    currency: string;
    amounts_unit: "halalas" | "riyals";
    note: string;
    summary: VATLine[];
  };
}

export interface StaffMember {
  member_id: number;
  name: string;
  invoice_count: number;
  total_sales: number;
  avg_sale: number;
}

export interface StaffReportResponse {
  message: string;
  data: {
    tab: "staff";
    period: ReportPeriod;
    branch_ids: number[] | null;
    currency: string;
    amounts_unit: "halalas" | "riyals";
    staff: StaffMember[];
  };
}

export interface StockKPIs {
  valuation_cost: number;
  active_skus: number;
  low_stock_count: number;
  dead_stock_count: number;
  dead_stock_value: number;
  dead_stock_days: number;
}

export interface LowStockItem {
  sku: string;
  name: string;
  stock: number;
  reorder_point: number;
}

export interface DeadStockItem {
  sku: string;
  name: string;
  stock: number;
  cost: number;
  days_since_sale: number;
}

export interface StockReportResponse {
  message: string;
  data: {
    tab: "stock";
    period: ReportPeriod;
    branch_ids: number[] | null;
    currency: string;
    amounts_unit: "halalas" | "riyals";
    kpis: StockKPIs;
    low_stock: LowStockItem[];
    dead_stock: DeadStockItem[];
    as_of: string;
  };
}

export interface ReportParams {
  preset?: "today" | "yesterday" | "week" | "month" | "quarter" | "year" | "custom";
  from?: string;
  to?: string;
  branch_ids?: number[];
}

// ─── Service ──────────────────────────────────────────────────────────────────

export const reportsService = {
  sales: (params?: ReportParams) => {
    const qs = new URLSearchParams();
    if (params?.preset) qs.set("preset", params.preset);
    if (params?.from) qs.set("from", params.from);
    if (params?.to) qs.set("to", params.to);
    if (params?.branch_ids?.length) {
      params.branch_ids.forEach(id => qs.append("branch_ids[]", String(id)));
    }
    return api.get<SalesReportResponse>(`subscriber/reports/sales?${qs}`);
  },

  vat: (params?: ReportParams) => {
    const qs = new URLSearchParams();
    if (params?.preset) qs.set("preset", params.preset);
    if (params?.from) qs.set("from", params.from);
    if (params?.to) qs.set("to", params.to);
    if (params?.branch_ids?.length) {
      params.branch_ids.forEach(id => qs.append("branch_ids[]", String(id)));
    }
    return api.get<VATReportResponse>(`subscriber/reports/vat?${qs}`);
  },

  staff: (params?: ReportParams) => {
    const qs = new URLSearchParams();
    if (params?.preset) qs.set("preset", params.preset);
    if (params?.from) qs.set("from", params.from);
    if (params?.to) qs.set("to", params.to);
    if (params?.branch_ids?.length) {
      params.branch_ids.forEach(id => qs.append("branch_ids[]", String(id)));
    }
    return api.get<StaffReportResponse>(`subscriber/reports/staff?${qs}`);
  },

  stock: (params?: ReportParams) => {
    const qs = new URLSearchParams();
    if (params?.preset) qs.set("preset", params.preset);
    if (params?.from) qs.set("from", params.from);
    if (params?.to) qs.set("to", params.to);
    if (params?.branch_ids?.length) {
      params.branch_ids.forEach(id => qs.append("branch_ids[]", String(id)));
    }
    return api.get<StockReportResponse>(`subscriber/reports/stock?${qs}`);
  },

  exportCSV: (params?: ReportParams) => {
    const qs = new URLSearchParams();
    if (params?.preset) qs.set("preset", params.preset);
    if (params?.from) qs.set("from", params.from);
    if (params?.to) qs.set("to", params.to);
    if (params?.branch_ids?.length) {
      params.branch_ids.forEach(id => qs.append("branch_ids[]", String(id)));
    }
    return api.get<Blob>(`subscriber/reports/export?${qs}`, {
      responseType: "blob",
    });
  },
};
