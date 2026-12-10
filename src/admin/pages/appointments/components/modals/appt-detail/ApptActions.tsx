import { Play, CheckCircle2, UserX, Ban } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import type { ApptStatus } from "../../../types";

const ACTION_CFG: { status: ApptStatus; label: string; Icon: typeof Play; cls: string }[] = [
  { status: "in-progress", label: "بدء الفحص", Icon: Play, cls: "border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100" },
  { status: "done", label: "تم الفحص", Icon: CheckCircle2, cls: "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100" },
  { status: "absent", label: "لم يحضر", Icon: UserX, cls: "border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100" },
  { status: "cancelled", label: "إلغاء الموعد", Icon: Ban, cls: "border-red-200 bg-red-50 text-red-600 hover:bg-red-100" },
];

interface Props {
  currentStatus: ApptStatus;
  onStatusChange: (status: ApptStatus) => void;
}

export function ApptActions({ currentStatus, onStatusChange }: Props) {
  const canAct = !["done", "absent", "cancelled"].includes(currentStatus);

  if (!canAct) return null;

  return (
    <div>
      <p className="mb-2 text-right text-xs font-semibold text-slate-400">تحديث الحالة</p>
      <div className="grid grid-cols-4 gap-2">
        {ACTION_CFG.map(({ status, label, Icon, cls }) => {
          const current = status === currentStatus;
          return (
            <button
              key={status}
              onClick={() => onStatusChange(status)}
              disabled={current}
              className={cn(
                "flex flex-col items-center justify-center gap-1.5 rounded-xl border px-1 py-2.5 text-[11px] font-semibold whitespace-nowrap transition cursor-pointer active:scale-95",
                "disabled:cursor-default disabled:opacity-40 disabled:active:scale-100",
                cls
              )}
            >
              <Icon className="h-4 w-4" />
              {label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
