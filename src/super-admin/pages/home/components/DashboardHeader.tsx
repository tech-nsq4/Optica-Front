import { Store, Plus, LayoutDashboard } from "lucide-react";
import { useNavigate } from "react-router-dom";
import type { DashboardSummary } from "@/super-admin/services/dashboard.service";

interface Props {
  summary?: DashboardSummary;
}

export function DashboardHeader({ summary }: Props) {
  const navigate = useNavigate();

  const today = new Date().toLocaleDateString("ar-EG", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-white px-6 py-5" style={{ boxShadow: "rgba(53, 55, 81, 0.06) 0px 6px 24px 0px" }}>
      <div className="flex items-center gap-4">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 ring-1 ring-indigo-100">
          <LayoutDashboard className="h-7 w-7" />
        </div>
        <div>
          <h1 className="text-2xl font-extrabold text-slate-800">لوحة المنصة</h1>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            {summary && (
              <>
                <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-600">
                  {summary.subscribers_count} محل
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-violet-50 px-2.5 py-0.5 text-xs font-semibold text-violet-600">
                  {summary.branches_count} فرع
                </span>
              </>
            )}
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-500">
              {today}
            </span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={() => navigate("/stores")}
          className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:border-indigo-200 hover:bg-indigo-50/50 hover:text-indigo-600 active:scale-95"
        >
          <Store className="h-4 w-4" />
          المحلات
        </button>
        <button
          onClick={() => navigate("/add-store")}
          className="flex cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-l from-indigo-600 to-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-300/50 transition hover:brightness-110 active:scale-95"
        >
          <Plus className="h-4 w-4" />
          إضافة محل
        </button>
      </div>
    </div>
  );
}