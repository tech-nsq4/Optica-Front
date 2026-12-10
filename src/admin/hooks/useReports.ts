import { useQuery } from "@tanstack/react-query";
import { reportsService, type ReportParams } from "@/admin/services/reports.service";

const KEY = ["admin", "reports"] as const;

export function useSalesReport(params?: ReportParams) {
  return useQuery({
    queryKey: [...KEY, "sales", params],
    queryFn:  () => reportsService.sales(params),
    staleTime: 1000 * 30, // 30 seconds
  });
}

export function useVATReport(params?: ReportParams) {
  return useQuery({
    queryKey: [...KEY, "vat", params],
    queryFn:  () => reportsService.vat(params),
    staleTime: 1000 * 30,
  });
}

export function useStaffReport(params?: ReportParams) {
  return useQuery({
    queryKey: [...KEY, "staff", params],
    queryFn:  () => reportsService.staff(params),
    staleTime: 1000 * 30,
  });
}

export function useStockReport(params?: ReportParams) {
  return useQuery({
    queryKey: [...KEY, "stock", params],
    queryFn:  () => reportsService.stock(params),
    staleTime: 1000 * 30,
  });
}
