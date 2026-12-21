import { Check, Loader2 } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { EmpSectionCard } from "./shared/EmpSectionCard";
import { useAdminBranches } from "@/admin/hooks/useBranches";

interface Props {
  branchMode: "specific" | "all";
  setBranchMode: (v: "specific" | "all") => void;
  selectedBranchIds: number[];
  toggleBranchId: (id: number) => void;
  defaultBranchId: number | null;
  setDefaultBranchId: (id: number) => void;
}

export function BranchesSection({
  branchMode, setBranchMode,
  selectedBranchIds = [], toggleBranchId,
  defaultBranchId, setDefaultBranchId,
}: Props) {
  const { data, isLoading } = useAdminBranches();
  const branches = data?.data.branches ?? [];

  return (
    <EmpSectionCard
      title="الفروع"
      hint="الموظف يرى بيانات الفروع المختارة فقط: المبيعات، والمخزون، والطلبات، ومواعيد الفحص، وملفات العملاء مشتركة."
    >
      <div className="space-y-4">
        {/* Mode */}
        <div className="grid grid-cols-2 gap-3">
          {([
            { key: "specific" as const, label: "فروع محددة", sub: "اختر فرعاً أو أكثر" },
            { key: "all"      as const, label: "كل الفروع",  sub: "يشمل أي فرع يُضاف مستقبلاً" },
          ]).map(opt => (
            <button key={opt.key} onClick={() => setBranchMode(opt.key)}
              className={cn(
                "flex items-start gap-3 rounded-xl border-2 px-4 py-3 text-right transition cursor-pointer",
                branchMode === opt.key ? "border-indigo-400 bg-indigo-50" : "border-slate-200 bg-white hover:border-slate-300"
              )}>
              <div className={cn(
                "mt-0.5 h-4 w-4 shrink-0 rounded-full border-2 flex items-center justify-center",
                branchMode === opt.key ? "border-indigo-600" : "border-slate-300"
              )}>
                {branchMode === opt.key && <span className="h-2 w-2 rounded-full bg-indigo-600" />}
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-800">{opt.label}</p>
                <p className="text-xs text-slate-400">{opt.sub}</p>
              </div>
            </button>
          ))}
        </div>

        {/* Branch cards */}
        {branchMode === "specific" && (
          isLoading ? (
            <div className="flex items-center gap-2 text-slate-400 text-sm py-2">
              <Loader2 className="h-4 w-4 animate-spin" />جاري تحميل الفروع...
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-3">
              {branches.map(b => {
                const checked = selectedBranchIds.includes(b.id);
                return (
                  <div key={b.id}
                    className={cn(
                      "rounded-xl border-2 px-4 py-3 transition cursor-pointer",
                      checked ? "border-indigo-400 bg-indigo-50" : "border-slate-200 bg-white hover:border-slate-300"
                    )}
                    onClick={() => toggleBranchId(b.id)}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className={cn(
                        "flex h-4 w-4 items-center justify-center rounded border transition",
                        checked ? "bg-indigo-600 border-indigo-600" : "border-slate-300 bg-white"
                      )}>
                        {checked && <Check className="h-2.5 w-2.5 text-white" />}
                      </div>
                      <p className="text-sm font-semibold text-slate-800">{b.name}</p>
                    </div>
                    {checked && (
                      <div
                        className="mt-2 flex items-center gap-2 text-xs text-slate-500"
                        onClick={e => e.stopPropagation()}
                      >
                        <div
                          onClick={() => setDefaultBranchId(b.id)}
                          className={cn(
                            "flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full border-2 cursor-pointer",
                            defaultBranchId === b.id ? "border-indigo-600" : "border-slate-300"
                          )}
                        >
                          {defaultBranchId === b.id && <span className="h-1.5 w-1.5 rounded-full bg-indigo-600" />}
                        </div>
                        الفرع الافتراضي عند الدخول
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )
        )}
      </div>
    </EmpSectionCard>
  );
}
