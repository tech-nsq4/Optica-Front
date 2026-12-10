import { AlertCircle, RefreshCw } from "lucide-react";
import { SHADOW } from "./constants";

interface ErrorBoxProps {
  onRetry: () => void;
}

export function ErrorBox({ onRetry }: ErrorBoxProps) {
  return (
    <div
      className="rounded-2xl bg-white py-14 px-6 text-center"
      style={{ boxShadow: SHADOW }}
      role="alert"
    >
      <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-rose-50">
        <AlertCircle className="h-6 w-6 text-rose-500" />
      </div>
      <p className="text-sm font-bold text-slate-800">تعذّر تحميل التقرير</p>
      <p className="mt-1 text-xs text-slate-400">تحقق من الاتصال وحاول مرة أخرى.</p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-bold text-white hover:bg-indigo-700 transition cursor-pointer active:scale-95"
      >
        <RefreshCw className="h-4 w-4" />
        إعادة المحاولة
      </button>
    </div>
  );
}
