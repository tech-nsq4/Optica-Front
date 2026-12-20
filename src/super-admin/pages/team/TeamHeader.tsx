import { Plus, Users } from "lucide-react";
import type { TeamMember } from "@/super-admin/services/team.service";

const SHADOW = "rgba(53, 55, 81, 0.06) 0px 6px 24px 0px";

interface Props {
  members?: TeamMember[];
  loading?: boolean;
  onAdd: () => void;
}

export function TeamHeader({ members = [], loading, onAdd }: Props) {
  const activeCount = members.filter((m) => m.status === "active" && m.is_active).length;

  return (
    <div
      dir="rtl"
      className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-white px-5 py-4 ring-1 ring-slate-100"
      style={{ boxShadow: SHADOW }}
    >
      <div className="flex items-center gap-3">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
          <Users className="h-6 w-6" />
        </span>
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-xl font-extrabold text-slate-800">فريق المنصة</h1>
            {!loading && members.length > 0 && (
              <span className="rounded-full bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-500 ring-1 ring-slate-100">
                {activeCount} نشط من {members.length}
              </span>
            )}
          </div>
          <p className="mt-0.5 text-xs text-slate-400">
            الموظفون الداخليون في نسق الذين يديرون المنصة. منفصلون تماماً عن موظفي المحلات.
          </p>
        </div>
      </div>

      <button
        onClick={onAdd}
        className="flex cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-l from-indigo-600 to-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-300/50 transition hover:brightness-110 active:scale-95"
      >
        <Plus className="h-4 w-4" />
        إضافة عضو
      </button>
    </div>
  );
}