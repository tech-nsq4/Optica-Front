import { useAppStore } from "@/shared/store/useAppStore";

export function useBranchContext(): number | undefined {
  const branchSession    = useAppStore((s) => s.branchSession);
  const selectedBranchId = useAppStore((s) => s.selectedBranchId);

  if (!branchSession) return undefined;

  const { all_branches, is_system_admin } = branchSession;

  if (all_branches || is_system_admin) {
    return selectedBranchId ?? undefined;
  }

  // Restricted users are scoped to the server-side working branch.
  return undefined;
}

/** Keeps the prior explicit working-branch behavior for modules outside the branch-filter guide. */
export function useEffectiveBranchContext(): number | undefined {
  const branchSession = useAppStore((s) => s.branchSession);
  const selectedBranchId = useAppStore((s) => s.selectedBranchId);

  if (!branchSession) return undefined;
  if (branchSession.all_branches || branchSession.is_system_admin) return selectedBranchId ?? undefined;
  return branchSession.working_branch?.id;
}

/** Distinguishes cache entries that intentionally send no branch_id. */
export function useBranchContextKey(): string {
  const branchSession = useAppStore((s) => s.branchSession);
  const selectedBranchId = useAppStore((s) => s.selectedBranchId);

  if (!branchSession) return "no-session";
  if (branchSession.all_branches || branchSession.is_system_admin) {
    return selectedBranchId == null ? "all-branches" : `branch:${selectedBranchId}`;
  }
  return `working-branch:${branchSession.working_branch?.id ?? "unselected"}`;
}
