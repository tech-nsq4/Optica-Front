import { Plus, Trash2 } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { EmpSectionCard } from "./shared/EmpSectionCard";
import { EmpInput }       from "./shared/EmpInput";
import { EmpSelect }      from "./shared/EmpSelect";

export interface Exception { id: string; perm: string; action: string; }

interface Props {
  exceptions: Exception[];
  setExceptions: (v: Exception[]) => void;
  newPerm: string; setNewPerm: (v: string) => void;
  newAction: string; setNewAction: (v: string) => void;
}

export function ExceptionsSection({ exceptions, setExceptions, newPerm, setNewPerm, newAction, setNewAction }: Props) {
  function add() {
    setExceptions([...exceptions, { id: Date.now().toString(), perm: newPerm, action: newAction }]);
  }

  return (
    <EmpSectionCard title="استثناءات لهذا الموظف" hint="اختياري: إضافة أو منع صلاحية لهذا الموظف فقط دون تغيير دوره.">
      <div className="space-y-3">
        {exceptions.map(ex => (
          <div key={ex.id} className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50 px-4 py-2.5">
            <button onClick={() => setExceptions(exceptions.filter(x => x.id !== ex.id))} className="shrink-0 text-slate-300 hover:text-red-400 transition cursor-pointer">
              <Trash2 className="h-4 w-4" />
            </button>
            <span className={cn("shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold", ex.action === "مسموح" ? "bg-emerald-50 text-emerald-600" : "bg-red-50 text-red-500")}>
              ● {ex.action}
            </span>
            <span className="flex-1 text-sm text-slate-700 text-right">{ex.perm}</span>
          </div>
        ))}
        <div className="flex items-center gap-2">
          <button onClick={add} className="flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-2 text-xs font-bold text-white hover:bg-indigo-500 transition cursor-pointer shrink-0">
            <Plus className="h-3.5 w-3.5" />إضافة
          </button>
          <div className="w-28"><EmpSelect value={newAction} options={["مسموح", "ممنوع"]} onChange={setNewAction} /></div>
          <div className="flex-1"><EmpInput value={newPerm} onChange={setNewPerm} placeholder="اسم الصلاحية" /></div>
        </div>
      </div>
    </EmpSectionCard>
  );
}
