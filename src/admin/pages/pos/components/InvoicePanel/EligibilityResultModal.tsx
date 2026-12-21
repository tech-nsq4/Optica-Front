import { X, CheckCircle2, XCircle, AlertCircle } from "lucide-react";
import type { EligibilityStatus } from "@/admin/services/insurance.types";

interface EligibilityResultModalProps {
  status: EligibilityStatus;
  requestId: string;
  policies: Array<{ label: string; reference: string }>;
  customerName: string;
  onClose: () => void;
}

export function EligibilityResultModal({
  status,
  requestId,
  policies,
  customerName,
  onClose,
}: EligibilityResultModalProps) {
  const statusConfig = {
    eligible: {
      icon: <CheckCircle2 className="h-6 w-6 text-emerald-600" />,
      title: "✓ الأهلية سارية",
      bgColor: "bg-emerald-50",
      borderColor: "border-emerald-200",
      textColor: "text-emerald-700",
    },
    inactive: {
      icon: <AlertCircle className="h-6 w-6 text-amber-600" />,
      title: "الوثيقة غير نشطة",
      bgColor: "bg-amber-50",
      borderColor: "border-amber-200",
      textColor: "text-amber-700",
    },
    not_found: {
      icon: <XCircle className="h-6 w-6 text-rose-600" />,
      title: "لم يتم العثور على تغطية",
      bgColor: "bg-rose-50",
      borderColor: "border-rose-200",
      textColor: "text-rose-700",
    },
    unavailable: {
      icon: <AlertCircle className="h-6 w-6 text-slate-600" />,
      title: "الخدمة غير متاحة حالياً",
      bgColor: "bg-slate-50",
      borderColor: "border-slate-200",
      textColor: "text-slate-700",
    },
  };

  const config = statusConfig[status];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" dir="rtl">
      <div className="relative w-full max-w-md rounded-2xl bg-white shadow-xl animate-in zoom-in-95 fade-in duration-200">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <h2 className="text-lg font-bold text-slate-800">نتيجة التحقق من الأهلية</h2>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="space-y-4 px-6 py-5">
          {/* Customer Name */}
          <div className="text-center pb-2">
            <p className="text-sm text-slate-500">العميل</p>
            <p className="text-lg font-bold text-slate-800 mt-1">{customerName}</p>
          </div>

          {/* Status Result */}
          <div
            className={`rounded-xl border-2 px-4 py-4 space-y-3 ${config.bgColor} ${config.borderColor}`}
          >
            <div className="flex items-center gap-3">
              {config.icon}
              <div className="flex-1">
                <p className={`text-base font-bold ${config.textColor}`}>{config.title}</p>
                {requestId && (
                  <p className="text-[11px] text-slate-500 mt-1 font-mono" dir="ltr">
                    Request ID: {requestId}
                  </p>
                )}
              </div>
            </div>

            {/* Policies List */}
            {policies.length > 0 && status === "eligible" && (
              <div className="pt-3 border-t border-current/10">
                <p className="text-xs text-slate-600 font-semibold mb-2">الوثائق المغطاة:</p>
                <ul className="space-y-1.5">
                  {policies.map((policy, idx) => (
                    <li
                      key={idx}
                      className="flex items-center gap-2 text-xs text-slate-700 bg-white/50 rounded-lg px-3 py-2"
                    >
                      <span className="text-emerald-600 text-base">•</span>
                      <span className="flex-1">{policy.label}</span>
                      <span className="font-mono text-[10px] text-slate-400" dir="ltr">
                        ({policy.reference})
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Info Note */}
          <div className="rounded-lg bg-blue-50 border border-blue-200 px-4 py-3">
            <p className="text-xs text-blue-700 text-center leading-relaxed">
              💡 التحقق من سريان التغطية، وليس موافقة على الخدمة أو تحديد مبلغ التأمين.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-slate-100 px-6 py-4">
          <button
            onClick={onClose}
            className="w-full rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-indigo-500 transition"
          >
            إغلاق
          </button>
        </div>
      </div>
    </div>
  );
}
