import { useQuery } from "@tanstack/react-query";
import { reportsService, type ReportParams } from "@/admin/services/reports.service";

// ─── Query Keys ───────────────────────────────────────────────────────────────

export const REPORTS_KEYS = {
  sales: (params?: ReportParams) => ["reports", "sales", params] as const,
  vat: (params?: ReportParams) => ["reports", "vat", params] as const,
  staff: (params?: ReportParams) => ["reports", "staff", params] as const,
  stock: (params?: ReportParams) => ["reports", "stock", params] as const,
  branches: (params?: ReportParams) => ["reports", "branches", params] as const,
  payments: (params?: ReportParams) => ["reports", "payments", params] as const,
  products: (params?: ReportParams) => ["reports", "products", params] as const,
  categories: (params?: ReportParams) => ["reports", "categories", params] as const,
  insurance: (params?: ReportParams) => ["reports", "insurance", params] as const,
  movements: (params?: ReportParams) => ["reports", "movements", params] as const,
  asOf: (params?: ReportParams) => ["reports", "as_of", params] as const,
  orders: (params?: ReportParams) => ["reports", "orders", params] as const,
  profits: (params?: ReportParams) => ["reports", "profits", params] as const,
};

// ─── Hooks ────────────────────────────────────────────────────────────────────

/**
 * Get sales report
 */
export function useSalesReport(params?: ReportParams) {
  return useQuery({
    queryKey: REPORTS_KEYS.sales(params),
    queryFn: () => reportsService.getSalesReport(params),
  });
}

/**
 * Get VAT report
 */
export function useVATReport(params?: ReportParams) {
  return useQuery({
    queryKey: REPORTS_KEYS.vat(params),
    queryFn: () => reportsService.getVATReport(params),
  });
}

/**
 * Get staff performance report
 */
export function useStaffReport(params?: ReportParams) {
  return useQuery({
    queryKey: REPORTS_KEYS.staff(params),
    queryFn: () => reportsService.getStaffReport(params),
  });
}

/**
 * Get stock report
 */
export function useStockReport(params?: ReportParams) {
  return useQuery({
    queryKey: REPORTS_KEYS.stock(params),
    queryFn: () => reportsService.getStockReport(params),
  });
}

/**
 * Get branches performance report
 */
export function useBranchesReport(params?: ReportParams) {
  return useQuery({
    queryKey: REPORTS_KEYS.branches(params),
    queryFn: () => reportsService.getBranchesReport(params),
  });
}

/**
 * Get payments report
 */
export function usePaymentsReport(params?: ReportParams) {
  return useQuery({
    queryKey: REPORTS_KEYS.payments(params),
    queryFn: () => reportsService.getPaymentsReport(params),
  });
}

/**
 * Get products performance report
 */
export function useProductsReport(params?: ReportParams) {
  return useQuery({
    queryKey: REPORTS_KEYS.products(params),
    queryFn: () => reportsService.getProductsReport(params),
  });
}

/**
 * Get categories performance report
 */
export function useCategoriesReport(params?: ReportParams) {
  return useQuery({
    queryKey: REPORTS_KEYS.categories(params),
    queryFn: () => reportsService.getCategoriesReport(params),
  });
}

/**
 * Get insurance claims report
 */
export function useInsuranceReport(params?: ReportParams) {
  return useQuery({
    queryKey: REPORTS_KEYS.insurance(params),
    queryFn: () => reportsService.getInsuranceReport(params),
  });
}

/**
 * Get stock movements report
 */
export function useMovementsReport(params?: ReportParams) {
  return useQuery({
    queryKey: REPORTS_KEYS.movements(params),
    queryFn: () => reportsService.getMovementsReport(params),
  });
}

/**
 * Get inventory as of date report
 */
export function useAsOfReport(params?: ReportParams) {
  return useQuery({
    queryKey: REPORTS_KEYS.asOf(params),
    queryFn: () => reportsService.getAsOfReport(params),
  });
}

/**
 * Get orders report
 */
export function useOrdersReport(params?: ReportParams) {
  return useQuery({
    queryKey: REPORTS_KEYS.orders(params),
    queryFn: () => reportsService.getOrdersReport(params),
  });
}

/**
 * Get profits and margins report
 */
export function useProfitsReport(params?: ReportParams) {
  return useQuery({
    queryKey: REPORTS_KEYS.profits(params),
    queryFn: () => reportsService.getProfitsReport(params),
  });
}
