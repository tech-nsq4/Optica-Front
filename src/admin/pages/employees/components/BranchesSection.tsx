import { Check, Loader2 } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { EmpSectionCard } from "./shared/EmpSectionCard";
import { EmpField } from "./shared/EmpField";
import { EmpInput } from "./shared/EmpInput";
import { useAdminBranches } from "@/admin/hooks/useBranches";
import { useAppStore } from "@/shared/store/useAppStore";

interface Props {
  branchMode: "specific" | "all";
  setBranchMode: (v: "specific" | "all") => void;
  selectedBranchIds: number[];
  toggleBranchId: (id: number) => void;
  defaultBranchId: number | null;
  setDefaultBranchId: (id: number) => void;
  isSystemAdmin: boolean;
  setIsSystemAdmin: (v: boolean) => void;
  commissionRate: string;
  setCommissionRate: (v: string) => void;
  salary: string;
  setSalary: (v: string) => void;
}

export function BranchesSection({
  branchMode, setBranchMode,
  selectedBranchIds = [], toggleBranchId,
  defaultBranchId, setDefaultBranchId,
  isSystemAdmin, setIsSystemAdmin,
  commissionRate, setCommissionRate,
  salary, setSalary,
}: Props) {
  const { data, isLoading } = useAdminBranches();
  const branches = data?.data.branches ?? [];

  // المستخدم الحالي: هل عنده صلاحية كل الفروع؟
  const adminUser = useAppStore((s) => s.adminUser);
  const canGrantAllBranches = adminUser?.all_branches === true;

  return (
    <EmpSectionCard
      title="الفروع والصلاحيات"
      hint="الموظف يرى بيانات الفروع المختارة فقط. ملفات العملاء مشتركة بين كل الفروع."
    >
      <div className="space-y-5">
        {/* نسبة العمولة */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <EmpField
            label="نسبة عمولة البيع %"
            hint="تؤثر على الفواتير الجديدة فقط. 0 = بدون عمولة."
          >
            <div className="relative">
              <EmpInput
                value={commissionRate}
                onChange={setCommissionRate}
                placeholder="0.00"
                dir="ltr"
                type="number"
                step={0.01}
                min={0}
                max={100}
              />
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-slate-400">%</span>
            </div>
          </EmpField>
          <EmpField label="الراتب الشهري" hint="بالريال؛ يُرسل للـ API بالهللة. اتركه فارغًا بدون راتب.">
            <div className="relative">
              <EmpInput value={salary} onChange={setSalary} placeholder="0.00" dir="ltr" type="number" step={0.01} min={0} />
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-slate-400">ر.س</span>
            </div>
          </EmpField>
        </div>

        {/* نطاق الفروع */}
        <div>
          <p className="mb-2 text-xs font-medium text-slate-500 text-right">نطاق الفروع</p>
          <div className="grid grid-cols-2 gap-3">
            {([
              { key: "specific" as const, label: "فروع محددة", sub: "اختر فرعاً أو أكثر" },
              { key: "all"      as const, label: "كل الفروع",  sub: "يشمل أي فرع يُضاف مستقبلاً", disabled: !canGrantAllBranches },
            ]).map(opt => (
              <button
                key={opt.key}
                type="button"
                disabled={opt.disabled}
                onClick={() => !opt.disabled && setBranchMode(opt.key)}
                className={cn(
                  "flex items-start gap-3 rounded-xl border-2 px-4 py-3 text-right transition",
                  branchMode === opt.key ? "border-indigo-400 bg-indigo-50" : "border-slate-200 bg-white hover:border-slate-300",
                  opt.disabled && "cursor-not-allowed opacity-50"
                )}
              >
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
        </div>

        {/* مدير نظام — يظهر فقط لو specific */}
        {branchMode === "specific" && (
          <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
            <input
              type="checkbox"
              checked={isSystemAdmin}
              onChange={(e) => setIsSystemAdmin(e.target.checked)}
              className="mt-0.5 h-4 w-4 cursor-pointer rounded border-slate-300 text-indigo-600 accent-indigo-600"
            />
            <div>
              <p className="text-sm font-semibold text-slate-800">مدير نظام</p>
              <p className="text-xs text-slate-400">يرى عمليات فروعه كلها معاً بدون اختيار فرع اليوم</p>
            </div>
          </label>
        )}

        {/* قائمة الفروع */}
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
                        الفرع الافتراضي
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
