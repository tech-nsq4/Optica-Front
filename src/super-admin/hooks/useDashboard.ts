import { useQuery } from "@tanstack/react-query";
import { dashboardService } from "@/super-admin/services/dashboard.service";

export function useDashboard() {
  return useQuery({
    queryKey: ["super-admin", "dashboard"],
    queryFn: () => dashboardService.get(),
    staleTime: 1000 * 60 * 2, 
  });
}
