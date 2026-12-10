import { useAppStore } from "@/shared/store/useAppStore";

/**
 * Hook to get the currently selected branch ID
 * Returns the branch ID or null if not set
 * 
 * Usage:
 * ```tsx
 * const branchId = useBranchContext();
 * const { data } = useQuery({
 *   queryKey: ['invoices', branchId],
 *   queryFn: () => invoicesService.list({ branch_id: branchId }),
 *   enabled: !!branchId,
 * });
 * ```
 */
export function useBranchContext() {
  const selectedBranchId = useAppStore(state => state.selectedBranchId);
  return selectedBranchId;
}
