import { useQuery } from "@tanstack/react-query";
import { branchesService } from "@/admin/services/branches.service";
import { usePermissions } from "@/admin/hooks/usePermissions";

export function useAdminBranches() {
  const permissions = usePermissions();
  
  // Check if user has permission to view branches
  const canViewBranches = permissions.includes('*') || 
                          permissions.includes('branches.view') || 
                          permissions.includes('branches.manage');
  
  return useQuery({
    queryKey: ["admin", "branches"],
    queryFn:  () => branchesService.list(),
    staleTime: 1000 * 60 * 10,
    enabled: canViewBranches, // Only fetch if user has permission
  });
}
