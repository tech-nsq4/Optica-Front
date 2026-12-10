import { useNavigate } from "react-router-dom";
import { ChevronLeft, LogIn, Layers, Ban, Trash2 } from "lucide-react";

interface Props {
  name: string;
  initials: string;
  slug: string;
  since: string;
  status: string;
  onLogin: () => void;
  onChangePlan: () => void;
  onSuspend: () => void;
  onDelete: () => void;
}

const statusConfig: Record<string, { label: string; color: string; dot: string }> = {
  active:    { label: "نشط",    color: "bg-emerald-50 text-emerald-600", dot: "bg-emerald-400" },
  trial:     { label: "تجربة",  color: "bg-indigo-50 text-indigo-600",   dot: "bg-indigo-400" },
  overdue:   { label: "متأخر",  color: "bg-red-50 text-red-500",         dot: "bg-red-400" },
  suspended: { label: "موقوف",  color: "bg-slate-100 text-slate-500",    dot: "bg-slate-400" },
  cancelled: { label: "ملغي",   color: "bg-slate-100 text-slate-400",    dot: "bg-slate-300" },
};

export function StoreDetailHeader({ name, initials, slug, since, status, onLogin, onChangePlan, onSuspend, onDelete }: Props) {
  const navigate = useNavigate();
  const st = statusConfig[status] ?? statusConfig.active;

  return (
    <div className="space-y-0">
      {/* Breadcrumb + Header — كارت أبيض */}
      <div className="rounded-2xl bg-white px-5 py-4 space-y-3"
        style={{ boxShadow: "rgba(53, 55, 81, 0.06) 0px 6px 24px 0px" }}>

        {/* Breadcrumb */}
        <nav className="flex items-center gap-1.5 text-xs text-slate-400">
          <button onClick={() => navigate("/stores")} className="hover:text-indigo-500 transition cursor-pointer">
            المحلات المشتركة
          </button>
          <ChevronLeft className="h-3 w-3" />
          <span className="text-slate-600">{name}</span>
        </nav>

        {/* Header */}
        <div className="flex items-center justify-between">
          {/* يمين */}
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-600 text-lg font-bold text-white shadow-md">
              {initials}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-bold text-slate-800">{name}</h1>
                <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${st.color}`}>
                  <span className={`h-1.5 w-1.5 rounded-full ${st.dot}`} />
                  {st.label}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">{slug} · مشترك منذ {since}</p>
            </div>
          </div>          {/* يسار — أزرار */}
          <div className="flex items-center gap-2">
            <button onClick={onDelete}
              className="flex cursor-pointer items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm font-medium text-red-500 hover:bg-red-100 transition active:scale-95">
              <Trash2 className="h-4 w-4" />
              حذف المحل
            </button>
            <button onClick={onSuspend}
              className="flex cursor-pointer items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm font-medium text-red-500 hover:bg-red-100 transition active:scale-95">
              <Ban className="h-4 w-4" />
              إيقاف الحساب
            </button>
            <button onClick={onChangePlan}
              className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 transition active:scale-95">
              <Layers className="h-4 w-4" />
              تغيير الباقة
            </button>
            <button onClick={onLogin}
              className="flex cursor-pointer items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500 transition active:scale-95">
              <LogIn className="h-4 w-4" />
              الدخول للدعم
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
