import { useQuery } from "@tanstack/react-query";
import { insuranceService } from "@/admin/services/insurance";
import { useBranchContext, useBranchContextKey } from "@/admin/hooks/useBranchContext";

export function useInsuranceReceivables(filters: {
  insurerId?: number;
  /** null explicitly means all branches; undefined follows the shared branch context. */
  branchId?: number | null;
}) {
  const contextBranchId = useBranchContext();
  const branchContextKey = useBranchContextKey();
  const branchId = filters.branchId === null ? undefined : filters.branchId ?? contextBranchId;

  return useQuery({
    queryKey: ["insurance", "receivables", { insurerId: filters.insurerId, branchId, branchContextKey }],
    queryFn: () => insuranceService.getReceivables({ insurer_id: filters.insurerId, branch_id: branchId }),
  });
}
