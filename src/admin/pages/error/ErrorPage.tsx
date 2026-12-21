import { useNavigate, useRouteError, isRouteErrorResponse } from "react-router-dom";
import { AlertTriangle } from "lucide-react";

export function ErrorPage() {
  const error = useRouteError();
  const navigate = useNavigate();

  let title = "حدث خطأ غير متوقع";
  let message = "يرجى المحاولة مرة أخرى أو العودة إلى الصفحة الرئيسية";

  if (isRouteErrorResponse(error)) {
    if (error.status === 404) {
      title = "الصفحة غير موجودة";
      message = "الرابط الذي فتحته غير موجود أو تم نقله";
    } else {
      title = `خطأ ${error.status}`;
      message = error.statusText || message;
    }
  } else if (error instanceof Error) {
    message = error.message;
  }

  return (
    <div
      className="flex h-full min-h-screen items-center justify-center p-6"
      style={{ background: "#f4f6f9" }}
      dir="rtl"
    >
      <div className="text-center space-y-5 max-w-sm">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50">
          <AlertTriangle className="h-8 w-8 text-red-500" />
        </div>

        <div>
          <h2 className="text-lg font-bold text-slate-800">{title}</h2>
          <p className="mt-1.5 text-sm text-slate-500">{message}</p>
        </div>

        <div className="flex justify-center gap-3">
          <button
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
          >
            رجوع
          </button>
          <button
            onClick={() => navigate("/dashboard", { replace: true })}
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 transition-colors"
          >
            الصفحة الرئيسية
          </button>
        </div>
      </div>
    </div>
  );
}
