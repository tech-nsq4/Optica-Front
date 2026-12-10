import { useEffect } from "react";
import { MapPin } from "lucide-react";
import { useAppStore } from "@/shared/store/useAppStore";
import { useAdminBranches } from "@/admin/hooks/useBranches";

export function BranchSelector() {
  const { data, isLoading, error } = useAdminBranches();
  const { selectedBranchId, setSelectedBranch } = useAppStore();

  const branches = data?.data.branches ?? [];
  const selectedBranch = branches.find(b => b.id === selectedBranchId) ?? branches[0];

  // Set first branch as default on initial load
  useEffect(() => {
    if (!selectedBranchId && branches.length > 0) {
      setSelectedBranch(branches[0].id);
    }
  }, [branches, selectedBranchId, setSelectedBranch]);

  // Loading state
  if (isLoading) {
    return (
      <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-50 text-slate-400">
        <MapPin className="h-4 w-4 animate-pulse" />
        <span className="text-sm">جاري التحميل...</span>
      </div>
    );
  }

  // Error state
  if (error || branches.length === 0) {
    return (
      <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-red-50 text-red-600 text-xs">
        <MapPin className="h-4 w-4" />
        <span>لا توجد فروع</span>
      </div>
    );
  }

  // Show selected branch without dropdown
  return (
    <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-indigo-50 border border-indigo-200">
      <MapPin className="h-4 w-4 text-indigo-600" />
      <span className="text-sm font-medium text-indigo-700">{selectedBranch?.name ?? "الفرع"}</span>
    </div>
  );
}
