import { Store, Plus } from "lucide-react";
import { useNavigate } from "react-router-dom";

export function DashboardHeader() {
  const navigate = useNavigate();
  return (
    <div className="flex items-center justify-between">
      {/* Title — يمين */}
      <div>
        <h1 className="text-xl font-bold text-slate-800">لوحة المنصة</h1>
        <p className="mt-0.5 text-xs text-slate-400">
          8 محلات · 22 فرعاً · 67 مستخدماً
          <span className="mx-2 text-slate-300">|</span>
          الثلاثاء 3 نوفمبر 2026
        </p>
      </div>
      {/* Buttons — يسار */}
      <div className="flex items-center gap-2">
        <button className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 shadow-sm transition hover:bg-slate-50 active:scale-95">
          <Store className="h-4 w-4" />
          المحلات
        </button>
        <button
          onClick={() => navigate("/add-store")}
          className="flex cursor-pointer items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-500 active:scale-95"
        >
          <Plus className="h-4 w-4" />
          إضافة محل
        </button>
      </div>
    </div>
  );
}
