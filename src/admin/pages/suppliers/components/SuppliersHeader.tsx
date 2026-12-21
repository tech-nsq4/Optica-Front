import { Plus } from "lucide-react";

const SHADOW = "rgba(53, 55, 81, 0.06) 0px 6px 24px 0px";

export function SuppliersHeader({
  suppliersCount,
  onAddClick,
}: {
  suppliersCount: number;
  onAddClick: () => void;
}) {
  return (
    <div
      className="rounded-2xl bg-white px-6 pt-5 pb-5 mb-5"
      style={{ boxShadow: SHADOW }}
    >
      <div className="flex items-start justify-between">
        <div className="text-right">
          <h1 className="text-2xl font-bold text-slate-800">الموردين</h1>
          <p className="text-xs text-slate-400 mt-1">
            {suppliersCount} مورد. إدارة الموردين والتواصل معهم.
          </p>
        </div>
        <button
          onClick={onAddClick}
          className="flex items-center gap-2 rounded-xl bg-indigo-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-indigo-600 transition cursor-pointer active:scale-95"
        >
          <Plus className="h-4 w-4" />
          مورد جديد
        </button>
      </div>
    </div>
  );
}
