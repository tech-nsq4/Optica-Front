import { api } from "@/shared/services/api";

// ─── Helper ───────────────────────────────────────────────────────────────────

function buildQuery(params: Record<string, unknown>): string {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== "") {
      if (Array.isArray(v)) {
        v.forEach((item) => qs.append(`${k}[]`, String(item)));
      } else {
        qs.append(k, String(v));
      }
    }
  });
  const str = qs.toString();
  return str ? `?${str}` : "";
}

// ─── Types ────────────────────────────────────────────────────────────────────

export interface ReportPeriod {
  preset: string;
  from: string;
  to: string;
  label: string;
  previous_from: string;
  previous_to: string;
}

export interface ReportBaseData {
  tab: string;
  period: ReportPeriod;
  branch_ids: number[] | null;
  currency: string;
  amounts_unit: string;
  can_costs: boolean;
  can_insurance: boolean;
}

// ─── Sales Report ─────────────────────────────────────────────────────────────

export interface SalesKPIs {
  net_sales: number;
  net_sales_change_pct: number | null;
  invoice_count: number;
  credit_note_count: number;
  avg_invoice: number;
  glasses_delivered: number;
  avg_fulfillment_days: number;
}

export interface SalesSummary {
  invoices: number;
  credit_notes: number;
  gross: number;
  discount: number;
  returns: number;
  vat: number;
  net: number;
  net_ex_vat: number;
  insurance: number;
  customer_paid: number;
  average: number;
}

export interface DailySales {
  day: string;
  net: number;
  invoices: number;
}

export interface CategorySales {
  category_id: number;
  slug: string;
  name: string;
  taxable: number;
  share_pct: number;
}

export interface TopProduct {
  product_id: number;
  name: string;
  qty: number;
  sales: number;
  margin_pct: number;
}

export interface SalesReportData extends ReportBaseData {
  kpis: SalesKPIs;
  summary: SalesSummary;
  daily: DailySales[];
  by_category: CategorySales[];
  top_products: TopProduct[];
}

// ─── VAT Report ───────────────────────────────────────────────────────────────

export interface VATInput {
  purchases_taxable: number;
  purchases_vat: number;
  purchase_returns_taxable: number;
  purchase_returns_vat: number;
  expenses_taxable: number;
  expenses_vat: number;
  journal_vat: number;
  total: number;
}

export interface VATTotals {
  sales_taxable: number;
  sales_vat: number;
  returns_taxable: number;
  returns_vat: number;
  net_taxable: number;
  net_vat: number;
  input: VATInput;
  payable: number;
}

export interface VATSummaryLine {
  code: string;
  label: string;
  amount: number;
  adjustments: number;
  vat: number;
}

export interface VATReportData extends ReportBaseData {
  note: string;
  totals: VATTotals;
  summary: VATSummaryLine[];
}

// ─── Staff Report ─────────────────────────────────────────────────────────────

export interface StaffMember {
  cashier_id: number;
  name: string;
  branch: string;
  invoice_count: number;
  sales_total: number;
  avg_discount_pct: number;
  return_count: number;
}

export interface StaffReportData extends ReportBaseData {
  staff: StaffMember[];
}

// ─── Stock Report ─────────────────────────────────────────────────────────────

export interface StockKPIs {
  valuation_cost: number;
  active_skus: number;
  low_stock_count: number;
  dead_stock_count: number;
  dead_stock_value: number;
  dead_stock_days: number;
}

export interface LowStockItem {
  product_id: number;
  name: string;
  sku: string;
  branch_id: number;
  qty: number;
  min_stock: number;
}

export interface StockReportData extends ReportBaseData {
  kpis: StockKPIs;
  low_stock: LowStockItem[];
  dead_stock: LowStockItem[];
  as_of: string;
}

// ─── Branches Report ──────────────────────────────────────────────────────────

export interface BranchPerformance {
  branch_id: number;
  code: string;
  name: string;
  invoices: number;
  sales: number;
  returns: number;
  tax: number;
  net: number;
}

export interface BranchesReportData extends ReportBaseData {
  branches: BranchPerformance[];
}

// ─── Payments Report ──────────────────────────────────────────────────────────

export interface PaymentMethod {
  method: string;
  invoices: number;
  received: number;
  refunded: number;
  net: number;
}

export interface PaymentsReportData extends ReportBaseData {
  payments: PaymentMethod[];
  collections: PaymentMethod[];
  receivables: any[];
}

// ─── Products Report ──────────────────────────────────────────────────────────

export interface ProductPerformance {
  product_id: number;
  name: string;
  category: string;
  sold: number;
  returned: number;
  revenue: number;
}

export interface ProductsReportData extends ReportBaseData {
  products: ProductPerformance[];
}

// ─── Categories Report ────────────────────────────────────────────────────────

export interface CategoryPerformance {
  category_id: number;
  slug: string;
  name: string;
  taxable: number;
  share_pct: number;
}

export interface CategoriesReportData extends ReportBaseData {
  categories: CategoryPerformance[];
}

// ─── Insurance Report ─────────────────────────────────────────────────────────

export interface InsurerPerformance {
  insurer_id: number;
  name: string;
  claims: number;
  claimed: number;
  approved: number;
}

export interface CustomerStatement {
  customer_id: number | null;
  name: string;
  documents: number;
  net_total: number;
  customer_share: number;
  insurer_share: number;
}

export interface InsuranceReportData extends ReportBaseData {
  insurers: InsurerPerformance[];
  customer_statements: CustomerStatement[];
}

// ─── Response Types ───────────────────────────────────────────────────────────

export interface SalesReportResponse {
  message: string;
  data: SalesReportData;
}

export interface VATReportResponse {
  message: string;
  data: VATReportData;
}

export interface StaffReportResponse {
  message: string;
  data: StaffReportData;
}

export interface StockReportResponse {
  message: string;
  data: StockReportData;
}

export interface BranchesReportResponse {
  message: string;
  data: BranchesReportData;
}

export interface PaymentsReportResponse {
  message: string;
  data: PaymentsReportData;
}

export interface ProductsReportResponse {
  message: string;
  data: ProductsReportData;
}

export interface CategoriesReportResponse {
  message: string;
  data: CategoriesReportData;
}

export interface InsuranceReportResponse {
  message: string;
  data: InsuranceReportData;
}

// ─── Movements Report ─────────────────────────────────────────────────────────

export interface StockMovement {
  id: number;
  created_at: string;
  type: string; // "sale", "opening", "purchase", "adjustment", etc.
  branch_id: number;
  branch: string;
  product: string;
  sku: string;
  delta: number;
  unit_cost: number | null;
}

export interface MovementsReportData extends ReportBaseData {
  movements: StockMovement[];
}

export interface MovementsReportResponse {
  message: string;
  data: MovementsReportData;
}

// ─── As Of Report ─────────────────────────────────────────────────────────────

export interface AsOfItem {
  product_id: number;
  name: string;
  sku: string;
  branch_id: number;
  branch: string;
  stock: number;
  unit_cost: number | null;
  cost_value: number;
}

export interface AsOfReportData extends ReportBaseData {
  as_of: AsOfItem[];
  as_of_date: string;
}

export interface AsOfReportResponse {
  message: string;
  data: AsOfReportData;
}

// ─── Orders Report ────────────────────────────────────────────────────────────

export interface OrderReportItem {
  id: number;
  number: string;
  status: string;
  due_date: string;
  created_at: string;
  cashier: string;
  customer: string;
  branch: string;
  total: number;
  balance: number;
}

export interface OrdersByStage {
  delivered?: number;
  lab?: number;
  qc?: number;
  ready?: number;
  [key: string]: number | undefined;
}

export interface OrdersReportData extends ReportBaseData {
  orders: OrderReportItem[];
  by_stage: OrdersByStage;
}

export interface OrdersReportResponse {
  message: string;
  data: OrdersReportData;
}

// ─── Profits Report ───────────────────────────────────────────────────────────

export interface ProfitLine {
  id: number;
  product_id: number;
  name: string;
  quantity: number;
  price: number;
  unit_cost: number | null;
  restock: number;
  invoice_id: number;
  number: string;
  invoice_type: string;
  subtotal: number;
  discount: number;
  branch_id: number;
  revenue: number;
  cost: number | null;
  damaged_cost: number;
}

export interface ProfitsKPIs {
  net_sales_ex_vat: number;
  cogs: number;
  gross_profit: number;
  margin_pct: number;
  net_profit: number | null;
  inventory_value: number;
  missing_cost_lines: number;
  unknown_stock: number;
  complete_profit: boolean;
}

export interface ProfitsBreakdown {
  net_sales_ex_vat: number;
  sale_cost: number;
  restocked_cost: number;
  damaged_cost: number;
  gross_profit: number;
  operating_expenses: number;
  insurer_writeoffs: number;
  inventory_adjustments: number;
  journal_net: number;
  net_profit: number | null;
}

export interface ProfitsReportData extends ReportBaseData {
  sales: number;
  cost: number;
  damaged_cost: number;
  profit: number;
  operating_expenses: number;
  expenses_tax: number;
  insurer_writeoffs: number;
  inventory_adjustments: number;
  unknown_adjustments: number;
  journal_expenses: number;
  journal_income: number;
  net_profit: number | null;
  complete_profit: boolean;
  unknown_lines: number;
  unknown_stock: number;
  inventory_value: number;
  lines: ProfitLine[];
  kpis: ProfitsKPIs;
  breakdown: ProfitsBreakdown;
  by_category: CategorySales[];
  top_products: TopProduct[];
  note: string;
}

export interface ProfitsReportResponse {
  message: string;
  data: ProfitsReportData;
}

// ─── Commissions Report ───────────────────────────────────────────────────────

export interface CommissionRow {
  salesperson_id: number;
  name: string;
  branch: string | null;
  current_rate: number;
  invoice_count: number;
  return_count: number;
  sales_net: number;
  returns_net: number;
  net_sales: number;
  sales_commission: number;
  returns_commission: number;
  commission: number;
}

export interface CommissionsReportData {
  tab: "commissions";
  period: ReportPeriod;
  commissions: CommissionRow[];
  totals: {
    invoice_count: number;
    net_sales: number;
    sales_commission: number;
    returns_commission: number;
    commission: number;
  };
  uncommissioned_sales: { invoice_count: number; sales_net: number };
}

export interface CommissionsReportResponse {
  message: string;
  data: CommissionsReportData;
}

// ─── Query Params ─────────────────────────────────────────────────────────────

export interface ReportParams {
  preset?: string;
  from?: string;
  to?: string;
  branch_id?: number;
}

export interface ExportReportPayload {
  type: ExportType;
  preset?: string;
  from?: string;
  to?: string;
  branch_id?: number;
}

export type ExportType = "accountant" | "profits" | "costs";

// ─── Service ──────────────────────────────────────────────────────────────────

export const reportsService = {
  /**
   * GET /subscriber/reports/sales
   * Get sales report
   */
  getSalesReport: (params?: ReportParams) =>
    api.get<SalesReportResponse>(
      `subscriber/reports/sales${buildQuery(params as unknown as Record<string, unknown>)}`
    ),

  /**
   * GET /subscriber/reports/vat
   * Get VAT report
   */
  getVATReport: (params?: ReportParams) =>
    api.get<VATReportResponse>(
      `subscriber/reports/vat${buildQuery(params as unknown as Record<string, unknown>)}`
    ),

  /**
   * GET /subscriber/reports/staff
   * Get staff performance report
   */
  getStaffReport: (params?: ReportParams) =>
    api.get<StaffReportResponse>(
      `subscriber/reports/staff${buildQuery(params as unknown as Record<string, unknown>)}`
    ),

  /**
   * GET /subscriber/reports/stock
   * Get stock report
   */
  getStockReport: (params?: ReportParams) =>
    api.get<StockReportResponse>(
      `subscriber/reports/stock${buildQuery(params as unknown as Record<string, unknown>)}`
    ),

  /**
   * GET /subscriber/reports/branches
   * Get branches performance report
   */
  getBranchesReport: (params?: ReportParams) =>
    api.get<BranchesReportResponse>(
      `subscriber/reports/branches${buildQuery(params as unknown as Record<string, unknown>)}`
    ),

  /**
   * GET /subscriber/reports/payments
   * Get payments report
   */
  getPaymentsReport: (params?: ReportParams) =>
    api.get<PaymentsReportResponse>(
      `subscriber/reports/payments${buildQuery(params as unknown as Record<string, unknown>)}`
    ),

  /**
   * GET /subscriber/reports/products
   * Get products performance report
   */
  getProductsReport: (params?: ReportParams) =>
    api.get<ProductsReportResponse>(
      `subscriber/reports/products${buildQuery(params as unknown as Record<string, unknown>)}`
    ),

  /**
   * GET /subscriber/reports/categories
   * Get categories performance report
   */
  getCategoriesReport: (params?: ReportParams) =>
    api.get<CategoriesReportResponse>(
      `subscriber/reports/categories${buildQuery(params as unknown as Record<string, unknown>)}`
    ),

  /**
   * GET /subscriber/reports/insurance
   * Get insurance claims report
   */
  getInsuranceReport: (params?: ReportParams) =>
    api.get<InsuranceReportResponse>(
      `subscriber/reports/insurance${buildQuery(params as unknown as Record<string, unknown>)}`
    ),

  /**
   * GET /subscriber/reports/movements
   * Get stock movements report
   */
  getMovementsReport: (params?: ReportParams) =>
    api.get<MovementsReportResponse>(
      `subscriber/reports/movements${buildQuery(params as unknown as Record<string, unknown>)}`
    ),

  /**
   * GET /subscriber/reports/as_of
   * Get inventory as of date report
   */
  getAsOfReport: (params?: ReportParams) =>
    api.get<AsOfReportResponse>(
      `subscriber/reports/as_of${buildQuery(params as unknown as Record<string, unknown>)}`
    ),

  /**
   * GET /subscriber/reports/orders
   * Get orders report
   */
  getOrdersReport: (params?: ReportParams) =>
    api.get<OrdersReportResponse>(
      `subscriber/reports/orders${buildQuery(params as unknown as Record<string, unknown>)}`
    ),

  /**
   * GET /subscriber/reports/profits
   * Get profits and margins report
   */
  getProfitsReport: (params?: ReportParams) =>
    api.get<ProfitsReportResponse>(
      `subscriber/reports/profits${buildQuery(params as unknown as Record<string, unknown>)}`
    ),

  /**
   * GET /subscriber/reports/commissions
   * Get commissions report (requires reports.profit permission)
   */
  getCommissionsReport: (params?: ReportParams) =>
    api.get<CommissionsReportResponse>(
      `subscriber/reports/commissions${buildQuery(params as unknown as Record<string, unknown>)}`
    ),

  /**
   * POST /subscriber/reports/export
   * Export report as CSV (accountant, profits, or costs format).
   * Params sent in request body: type, preset, from, to, branch_id.
   * Returns a Blob with content-type text/csv.
   */
  exportReport: (payload: ExportReportPayload) =>
    api.postBlob("subscriber/reports/export", payload),
};

