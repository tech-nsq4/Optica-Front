import { useNavigate } from "react-router-dom";
import { Plus, Download, Store } from "lucide-react";
import { subscribersService } from "@/super-admin/services/subscribers.service";

const SHADOW = "rgba(53, 55, 81, 0.06) 0px 6px 24px 0px";

interface Props {
  total?: number;
}

export function StoresHeader({ total }: Props) {
  const navigate = useNavigate();

  return (
    <div
      className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-100 bg-white px-6 py-5"
      style={{ boxShadow: SHADOW }}
    >
      <div className="flex items-center gap-4">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 ring-1 ring-indigo-100">
          <Store className="h-7 w-7" />
        </div>
        <div>
          <h1 className="text-2xl font-extrabold text-slate-800">المحلات المشتركة</h1>
          <p className="mt-1 text-sm text-slate-400">
            {total != null ? `${total.toLocaleString("en-US")} محل مسجل — ` : ""}
            اضغط على أي محل لإدارته.
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={() => window.open(subscribersService.exportCsv(), "_blank")}
          className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 active:scale-95"
        >
          <Download className="h-4 w-4" />
          تصدير CSV
        </button>
        <button
          onClick={() => navigate("/add-store")}
          className="flex cursor-pointer items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm shadow-indigo-200 transition hover:bg-indigo-500 active:scale-95"
        >
          <Plus className="h-4 w-4" />
          إضافة محل
        </button>
      </div>
    </div>
  );
}