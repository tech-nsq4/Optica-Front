import { useQuery } from "@tanstack/react-query";
import { adminDashboardService } from "@/admin/services/dashboard.service";
import { useBranchContext, useBranchContextKey } from "./useBranchContext";
import { useAppStore } from "@/shared/store/useAppStore";

export function useAdminDashboard() {
  const branchId    = useBranchContext();
  const branchKey   = useBranchContextKey();
  const isLoggedIn  = !!useAppStore((s) => s.adminToken);

  return useQuery({
    queryKey: ["admin", "dashboard", branchKey, branchId],
    queryFn:  () => adminDashboardService.get(branchId),
    enabled:  isLoggedIn,          
    staleTime: 1000 * 30,
    refetchInterval: 1000 * 60,
  });
}

export function useAdminSalesSeries(days: number) {
  const branchId   = useBranchContext();
  const branchKey  = useBranchContextKey();
  const isLoggedIn = !!useAppStore((s) => s.adminToken);

  return useQuery({
    queryKey: ["admin", "dashboard", "sales", days, branchKey, branchId],
    queryFn:  () => adminDashboardService.getSales(days, branchId),
    enabled:  isLoggedIn,
    staleTime: 1000 * 60 * 5,
  });
}
