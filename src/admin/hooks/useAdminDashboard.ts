import { useQuery } from "@tanstack/react-query";
import { adminDashboardService } from "@/admin/services/dashboard.service";
import { useBranchContext } from "./useBranchContext";

export function useAdminDashboard() {
  const branchId = useBranchContext();

  return useQuery({
    queryKey: ["admin", "dashboard", branchId],
    queryFn: () => adminDashboardService.get(branchId ?? undefined),
    enabled: !!branchId,
    staleTime: 1000 * 30,
    refetchInterval: 1000 * 60,
  });
}

export function useAdminSalesSeries(days: number) {
  const branchId = useBranchContext();

  return useQuery({
    queryKey: ["admin", "dashboard", "sales", days, branchId],
    queryFn: () => adminDashboardService.getSales(days, branchId ?? undefined),
    enabled: !!branchId,
    staleTime: 1000 * 60 * 5,
    // Keep the previous chart visible while the next period loads
    placeholderData: (prev) => prev,
  });
}