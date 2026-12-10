import { useQuery, useQueryClient } from "@tanstack/react-query";
import { adminDashboardService } from "@/admin/services/dashboard.service";
import { useBranchContext } from "./useBranchContext";
import { useEffect } from "react";

export function useAdminDashboard() {
  const branchId = useBranchContext();
  const queryClient = useQueryClient();
  
  // Invalidate queries when branch changes
  useEffect(() => {
    if (branchId) {
      queryClient.invalidateQueries({ queryKey: ["admin", "dashboard"] });
    }
  }, [branchId, queryClient]);
  
  return useQuery({
    queryKey: ["admin", "dashboard", branchId],
    queryFn:  () => adminDashboardService.get(branchId ?? undefined),
    enabled: !!branchId,
    staleTime: 1000 * 30,
  });
}

export function useAdminSalesSeries(days: number) {
  const branchId = useBranchContext();
  const queryClient = useQueryClient();
  
  // Invalidate queries when branch changes
  useEffect(() => {
    if (branchId) {
      queryClient.invalidateQueries({ queryKey: ["admin", "dashboard", "sales"] });
    }
  }, [branchId, queryClient]);
  
  return useQuery({
    queryKey: ["admin", "dashboard", "sales", days, branchId],
    queryFn:  () => adminDashboardService.getSales(days, branchId ?? undefined),
    enabled: !!branchId,
    staleTime: 1000 * 60 * 5,
  });
}
