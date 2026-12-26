import { useQuery } from "@tanstack/react-query";
import { reportsService, type ReportParams } from "@/admin/services/reports.service";
import { useBranchContextKey } from "./useBranchContext";

// ─── Query Keys ───────────────────────────────────────────────────────────────

export const REPORTS_KEYS = {
  sales: (params?: ReportParams, branchKey?: string) => ["reports", "sales", branchKey, params] as const,
  vat: (params?: ReportParams, branchKey?: string) => ["reports", "vat", branchKey, params] as const,
  staff: (params?: ReportParams, branchKey?: string) => ["reports", "staff", branchKey, params] as const,
  stock: (params?: ReportParams, branchKey?: string) => ["reports", "stock", branchKey, params] as const,
  branches: (params?: ReportParams, branchKey?: string) => ["reports", "branches", branchKey, params] as const,
  payments: (params?: ReportParams, branchKey?: string) => ["reports", "payments", branchKey, params] as const,
  products: (params?: ReportParams, branchKey?: string) => ["reports", "products", branchKey, params] as const,
  categories: (params?: ReportParams, branchKey?: string) => ["reports", "categories", branchKey, params] as const,
  insurance: (params?: ReportParams, branchKey?: string) => ["reports", "insurance", branchKey, params] as const,
  movements: (params?: ReportParams, branchKey?: string) => ["reports", "movements", branchKey, params] as const,
  asOf: (params?: ReportParams, branchKey?: string) => ["reports", "as_of", branchKey, params] as const,
  orders: (params?: ReportParams, branchKey?: string) => ["reports", "orders", branchKey, params] as const,
  profits: (params?: ReportParams, branchKey?: string) => ["reports", "profits", branchKey, params] as const,
  commissions: (params?: ReportParams, branchKey?: string) => ["reports", "commissions", branchKey, params] as const,
};

// ─── Hooks ────────────────────────────────────────────────────────────────────

/**
 * Get sales report
 */
export function useSalesReport(params?: ReportParams) {
  const branchKey = useBranchContextKey();
  return useQuery({
    queryKey: REPORTS_KEYS.sales(params, branchKey),
    queryFn: () => reportsService.getSalesReport(params),
  });
}

/**
 * Get VAT report
 */
export function useVATReport(params?: ReportParams) {
  const branchKey = useBranchContextKey();
  return useQuery({
    queryKey: REPORTS_KEYS.vat(params, branchKey),
    queryFn: () => reportsService.getVATReport(params),
  });
}

/**
 * Get staff performance report
 */
export function useStaffReport(params?: ReportParams) {
  const branchKey = useBranchContextKey();
  return useQuery({
    queryKey: REPORTS_KEYS.staff(params, branchKey),
    queryFn: () => reportsService.getStaffReport(params),
  });
}

/**
 * Get stock report
 */
export function useStockReport(params?: ReportParams) {
  const branchKey = useBranchContextKey();
  return useQuery({
    queryKey: REPORTS_KEYS.stock(params, branchKey),
    queryFn: () => reportsService.getStockReport(params),
  });
}

/**
 * Get branches performance report
 */
export function useBranchesReport(params?: ReportParams) {
  const branchKey = useBranchContextKey();
  return useQuery({
    queryKey: REPORTS_KEYS.branches(params, branchKey),
    queryFn: () => reportsService.getBranchesReport(params),
  });
}

/**
 * Get payments report
 */
export function usePaymentsReport(params?: ReportParams) {
  const branchKey = useBranchContextKey();
  return useQuery({
    queryKey: REPORTS_KEYS.payments(params, branchKey),
    queryFn: () => reportsService.getPaymentsReport(params),
  });
}

/**
 * Get products performance report
 */
export function useProductsReport(params?: ReportParams) {
  const branchKey = useBranchContextKey();
  return useQuery({
    queryKey: REPORTS_KEYS.products(params, branchKey),
    queryFn: () => reportsService.getProductsReport(params),
  });
}

/**
 * Get categories performance report
 */
export function useCategoriesReport(params?: ReportParams) {
  const branchKey = useBranchContextKey();
  return useQuery({
    queryKey: REPORTS_KEYS.categories(params, branchKey),
    queryFn: () => reportsService.getCategoriesReport(params),
  });
}

/**
 * Get insurance claims report
 */
export function useInsuranceReport(params?: ReportParams) {
  const branchKey = useBranchContextKey();
  return useQuery({
    queryKey: REPORTS_KEYS.insurance(params, branchKey),
    queryFn: () => reportsService.getInsuranceReport(params),
  });
}

/**
 * Get stock movements report
 */
export function useMovementsReport(params?: ReportParams) {
  const branchKey = useBranchContextKey();
  return useQuery({
    queryKey: REPORTS_KEYS.movements(params, branchKey),
    queryFn: () => reportsService.getMovementsReport(params),
  });
}

/**
 * Get inventory as of date report
 */
export function useAsOfReport(params?: ReportParams) {
  const branchKey = useBranchContextKey();
  return useQuery({
    queryKey: REPORTS_KEYS.asOf(params, branchKey),
    queryFn: () => reportsService.getAsOfReport(params),
  });
}

/**
 * Get orders report
 */
export function useOrdersReport(params?: ReportParams) {
  const branchKey = useBranchContextKey();
  return useQuery({
    queryKey: REPORTS_KEYS.orders(params, branchKey),
    queryFn: () => reportsService.getOrdersReport(params),
  });
}

/**
 * Get profits and margins report
 */
export function useProfitsReport(params?: ReportParams) {
  const branchKey = useBranchContextKey();
  return useQuery({
    queryKey: REPORTS_KEYS.profits(params, branchKey),
    queryFn: () => reportsService.getProfitsReport(params),
  });
}

/**
 * Get commissions report (requires reports.profit permission).
 * Pass `undefined` as params to disable the query (user lacks permission).
 */
export function useCommissionsReport(params?: ReportParams) {
  const branchKey = useBranchContextKey();
  return useQuery({
    queryKey: REPORTS_KEYS.commissions(params, branchKey),
    queryFn:  () => reportsService.getCommissionsReport(params),
    enabled:  params !== undefined,
  });
}
