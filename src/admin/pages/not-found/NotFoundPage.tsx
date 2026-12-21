import { useNavigate } from "react-router-dom";
import { SearchX } from "lucide-react";

export function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <div
      className="flex h-full min-h-screen items-center justify-center p-6"
      style={{ background: "#f4f6f9" }}
      dir="rtl"
    >
      <div className="text-center space-y-5 max-w-sm">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50">
          <SearchX className="h-8 w-8 text-indigo-500" />
        </div>

        <div>
          <p className="text-5xl font-extrabold text-indigo-500">404</p>
          <h2 className="mt-2 text-lg font-bold text-slate-800">الصفحة غير موجودة</h2>
          <p className="mt-1.5 text-sm text-slate-500">
            الرابط الذي فتحته غير موجود أو تم نقله
          </p>
        </div>

        <button
          onClick={() => navigate("/dashboard", { replace: true })}
          className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 transition-colors"
        >
          العودة إلى الرئيسية
        </button>
      </div>
    </div>
  );
}
