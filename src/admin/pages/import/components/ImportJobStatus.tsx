import { Loader2, CheckCircle2, XCircle, AlertTriangle, FileCheck } from "lucide-react";
import type { ImportJob } from "@/admin/services/import.service";
import { BUSINESS_TIMEZONE } from "@/shared/utils/date";

const SHADOW = "0 1px 3px 0 rgb(0 0 0 / .06), 0 1px 2px -1px rgb(0 0 0 / .04)";

interface ImportJobStatusProps {
  job: ImportJob | undefined;
  isLoading: boolean;
  onConfirm: () => void;
  onReset: () => void;
  isConfirming: boolean;
}

export function ImportJobStatus({
  job,
  isLoading,
  onConfirm,
  onReset,
  isConfirming,
}: ImportJobStatusProps) {
  if (isLoading || !job) {
    return (
      <div
        className="rounded-2xl bg-white p-6 border border-slate-100"
        style={{ boxShadow: SHADOW }}
      >
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
        </div>
      </div>
    );
  }

  const statusConfig = {
    pending: {
      icon: AlertTriangle,
      color: "text-amber-600",
      bgColor: "bg-amber-50",
      borderColor: "border-amber-200",
      label: "في انتظار التأكيد",
    },
    confirmed: {
      icon: CheckCircle2,
      color: "text-emerald-600",
      bgColor: "bg-emerald-50",
      borderColor: "border-emerald-200",
      label: "تم التأكيد",
    },
    failed: {
      icon: XCircle,
      color: "text-rose-600",
      bgColor: "bg-rose-50",
      borderColor: "border-rose-200",
      label: "فشل",
    },
  };

  const config = statusConfig[job.status];
  const Icon = config.icon;

  return (
    <div
      className="rounded-2xl bg-white p-6 border border-slate-100"
      style={{ boxShadow: SHADOW }}
    >
      <h2 className="text-lg font-semibold text-slate-900 mb-5">حالة الاستيراد</h2>

      {/* Status indicator */}
      <div
        className={`rounded-xl border ${config.borderColor} ${config.bgColor} p-4 mb-5`}
      >
        <div className="flex items-center gap-3 mb-3">
          <Icon className={`h-6 w-6 ${config.color}`} />
          <div>
            <p className={`text-sm font-semibold ${config.color}`}>{config.label}</p>
            <p className="text-xs text-slate-600 mt-1">
              رقم العملية: #{job.id}
            </p>
          </div>
        </div>

        {/* Progress */}
        {job.status === "pending" && (
          <div className="space-y-2">
            <div className="flex justify-between text-xs text-slate-600">
              <span>اسم الملف: {job.file_name}</span>
              <span>
                {job.processed_rows} / {job.total_rows} صف
              </span>
            </div>
            <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
              <div
                className="bg-amber-500 h-full rounded-full transition-all duration-300"
                style={{
                  width: `${(job.processed_rows / job.total_rows) * 100}%`,
                }}
              />
            </div>
          </div>
        )}

        {/* Confirmed info */}
        {job.status === "confirmed" && (
          <div className="text-xs text-slate-600 space-y-1">
            <p>اسم الملف: {job.file_name}</p>
            <p>عدد الصفوف: {job.total_rows}</p>
            <p>تم المعالجة: {job.processed_rows}</p>
          </div>
        )}

        {/* Error info */}
        {job.status === "failed" && job.errors && (
          <div className="mt-3 rounded-lg bg-white/50 p-3 text-xs text-rose-700 border border-rose-200">
            <p className="font-semibold mb-1">الأخطاء:</p>
            <pre className="whitespace-pre-wrap">{job.errors}</pre>
          </div>
        )}
      </div>

      {/* File info */}
      <div className="rounded-lg bg-slate-50 p-4 mb-5 border border-slate-200">
        <div className="flex items-start gap-3">
          <FileCheck className="h-5 w-5 text-slate-600 mt-0.5" />
          <div className="flex-1">
            <p className="text-sm font-medium text-slate-900 mb-2">تفاصيل الملف</p>
            <div className="grid grid-cols-2 gap-2 text-xs text-slate-600">
              <div>
                <span className="text-slate-500">الملف:</span> {job.file_name}
              </div>
              <div>
                <span className="text-slate-500">عدد الصفوف:</span> {job.total_rows}
              </div>
              <div>
                <span className="text-slate-500">تاريخ الرفع:</span>{" "}
                {new Date(job.created_at).toLocaleString("ar-SA", {
                  timeZone: BUSINESS_TIMEZONE,
                })}
              </div>
              <div>
                <span className="text-slate-500">آخر تحديث:</span>{" "}
                {new Date(job.updated_at).toLocaleString("ar-SA", {
                  timeZone: BUSINESS_TIMEZONE,
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-3">
        {job.status === "pending" && (
          <button
            onClick={onConfirm}
            disabled={isConfirming}
            className="flex-1 flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-3 text-sm font-medium text-white hover:bg-emerald-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isConfirming ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                جاري التأكيد...
              </>
            ) : (
              <>
                <CheckCircle2 className="h-4 w-4" />
                تأكيد الاستيراد
              </>
            )}
          </button>
        )}
        <button
          onClick={onReset}
          disabled={isConfirming}
          className="px-4 py-3 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition-colors disabled:opacity-50"
        >
          {job.status === "confirmed" ? "استيراد ملف جديد" : "إلغاء"}
        </button>
      </div>
    </div>
  );
}
