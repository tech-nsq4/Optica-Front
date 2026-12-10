import { useNavigate } from "react-router-dom";
import { Plus } from "lucide-react";

const SHADOW = "rgba(53, 55, 81, 0.06) 0px 6px 24px 0px";

interface Props { total?: number }

export function StoresHeader({ total }: Props) {
  const navigate = useNavigate();
  return (
    <div className="flex items-start justify-between rounded-2xl bg-white px-5 py-4" style={{ boxShadow: SHADOW }}>
      <div>
        <h1 className="text-2xl font-bold text-slate-800">المحلات المشتركة</h1>
        <p className="mt-0.5 text-xs text-slate-400">
          {total != null ? `${total} محل مسجل · ` : ""}اضغط على أي محل لإدارته.
        </p>
      </div>
      <button
        onClick={() => navigate("/add-store")}
        className="flex cursor-pointer items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-500 transition active:scale-95"
      >
        <Plus className="h-4 w-4" />
        إضافة محل
      </button>
    </div>
  );
}
