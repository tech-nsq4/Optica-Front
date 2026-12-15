import { useQuery } from "@tanstack/react-query";
import { branchesService } from "@/admin/services/branches.service";
import { useAppStore } from "@/shared/store/useAppStore";

export function useAdminBranches() {
  const { adminUser } = useAppStore();
  

  const isAuthenticated = !!adminUser;
  
  return useQuery({
    queryKey: ["admin", "branches"],
    queryFn:  () => branchesService.list(),
    staleTime: 1000 * 60 * 10,
    enabled: isAuthenticated,
  });
}
