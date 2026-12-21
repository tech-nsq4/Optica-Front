import { useAppStore } from "@/shared/store/useAppStore";

export function useBranchContext() {
  const selectedBranchId = useAppStore(state => state.selectedBranchId);
  return selectedBranchId;
}
