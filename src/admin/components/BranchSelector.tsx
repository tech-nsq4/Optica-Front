import { useEffect } from "react";
import { MapPin } from "lucide-react";
import { useAppStore } from "@/shared/store/useAppStore";
import { useAdminBranches } from "@/admin/hooks/useBranches";

export function BranchSelector() {
  const { data, isLoading, error } = useAdminBranches();
  const { selectedBranchId, setSelectedBranch, branchSession } = useAppStore();

  const branches = data?.data.branches ?? [];

  // الموظف المقيّد: الفرع هو فرع اليوم اللي اختاره، مش أول فرع في القايمة
  const isRestricted =
    !!branchSession && !branchSession.all_branches && !branchSession.is_system_admin;
  const workingBranch = isRestricted ? branchSession.working_branch : null;

  const selectedBranch =
    workingBranch ?? branches.find((b) => b.id === selectedBranchId) ?? branches[0];
  const targetId = workingBranch?.id ?? selectedBranchId ?? branches[0]?.id;

  // خلي selectedBranchId في الـ store مطابق للفرع المعروض
  useEffect(() => {
    if (targetId && targetId !== selectedBranchId) {
      setSelectedBranch(targetId);
    }
  }, [targetId, selectedBranchId, setSelectedBranch]);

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
  if (error) {
    return (
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-red-50 border border-red-200 text-red-700">
          <MapPin className="h-4 w-4" />
          <span className="text-xs">فشل تحميل الفروع</span>
        </div>
        <button
          onClick={() => window.location.reload()}
          className="text-xs text-indigo-600 hover:text-indigo-700 font-medium"
        >
          إعادة المحاولة
        </button>
      </div>
    );
  }

  if (!selectedBranch) {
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
      <span className="text-sm font-medium text-indigo-700">{selectedBranch.name}</span>
    </div>
  );
}