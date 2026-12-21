import { useState } from "react";
import { CheckCircle2, XCircle, AlertCircle, Loader2, Shield } from "lucide-react";
import { insuranceService } from "@/admin/services/insurance";
import type { EligibilityStatus, EligibilityPolicy } from "@/admin/services/insurance.types";

interface EligibilityButtonProps {
  customerId: number;
  nationalId?: string;
  insurerId?: number | null;
  disabled?: boolean;
  hasUnsavedChanges?: boolean;
  hasPermission?: boolean;
}

export function EligibilityButton(props: EligibilityButtonProps) {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<EligibilityStatus | null>(null);
  const [requestId, setRequestId] = useState<string>("");
  const [policies, setPolicies] = useState<EligibilityPolicy[]>([]);
  const [error, setError] = useState("");

  const isDisabled = 
    props.disabled || 
    loading || 
    !props.insurerId || 
    !props.nationalId?.trim() ||
    props.hasUnsavedChanges ||
    props.hasPermission === false;

  async function handleCheck() {
    if (!props.nationalId?.trim()) {
      setError("يجب إدخال رقم الهوية أولاً");
      return;
    }
    if (!props.insurerId) {
      setError("يجب اختيار شركة التأمين أولاً");
      return;
    }
    
    setError("");
    setResult(null);
    setRequestId("");
    setPolicies([]);
    setLoading(true);
    
    try {
      const res = await insuranceService.checkCustomerEligibility(props.customerId);
      
      // قراءة حسب العقد: data.eligibility.status
      const status = res.data?.eligibility?.status;
      const reqId = res.data?.eligibility?.request_id;
      const policyList = res.data?.eligibility?.policies;
      
      if (status) {
        setResult(status);
        if (reqId) setRequestId(reqId);
        if (policyList && Array.isArray(policyList)) setPolicies(policyList);
      } else {
        setError("لم يتم العثور على نتيجة الأهلية");
      }
    } catch (err: any) {
      // قراءة دفاعية للأخطاء
      const errMsg = err?.response?.data?.message || err?.message || "فشل التحقق من الأهلية";
      setError(errMsg);
    } finally {
      setLoading(false);
    }
  }

  // إخفاء الزر إذا لا يوجد صلاحية
  if (props.hasPermission === false) {
    return null;
  }

  return (
    <div className="w-full space-y-3">
      <button
        type="button"
        onClick={handleCheck}
        disabled={isDisabled}
        className="w-full flex items-center justify-center gap-2 rounded-xl border-2 border-indigo-200 bg-indigo-50 px-4 py-2.5 text-sm font-semibold text-indigo-700 hover:bg-indigo-100 transition disabled:opacity-50 disabled:cursor-not-allowed"
        title={
          props.hasUnsavedChanges 
            ? "احفظ التعديلات أولاً للتحقق من البيانات المحدثة"
            : !props.insurerId
            ? "اختر شركة التأمين أولاً"
            : !props.nationalId?.trim()
            ? "أدخل رقم الهوية أولاً"
            : undefined
        }
      >
        {loading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            جارٍ التحقق...
          </>
        ) : (
          <>
            <Shield className="h-4 w-4" />
            تحقق من الأهلية
          </>
        )}
      </button>

      {props.hasUnsavedChanges && (
        <div className="flex items-start gap-2 rounded-lg bg-amber-50 border border-amber-200 px-3 py-2">
          <AlertCircle className="h-3.5 w-3.5 text-amber-600 mt-0.5 shrink-0" />
          <p className="text-[11px] text-amber-700 text-right">
            احفظ التعديلات أولاً للتحقق من البيانات الحالية
          </p>
        </div>
      )}

      {result && (
        <div
          className={`rounded-xl border px-4 py-3 space-y-2 ${
            result === "eligible"
              ? "bg-emerald-50 border-emerald-200"
              : result === "inactive"
              ? "bg-amber-50 border-amber-200"
              : result === "not_found"
              ? "bg-rose-50 border-rose-200"
              : "bg-slate-50 border-slate-200"
          }`}
        >
          <div className="flex items-start gap-3">
            {result === "eligible" && <CheckCircle2 className="h-4 w-4 text-emerald-600 mt-0.5 shrink-0" />}
            {result === "inactive" && <AlertCircle className="h-4 w-4 text-amber-600 mt-0.5 shrink-0" />}
            {result === "not_found" && <XCircle className="h-4 w-4 text-rose-600 mt-0.5 shrink-0" />}
            {result === "unavailable" && <AlertCircle className="h-4 w-4 text-slate-600 mt-0.5 shrink-0" />}
            <div className="flex-1">
              <p className={`text-xs font-semibold text-right ${
                result === "eligible"
                  ? "text-emerald-700"
                  : result === "inactive"
                  ? "text-amber-700"
                  : result === "not_found"
                  ? "text-rose-700"
                  : "text-slate-700"
              }`}>
                {result === "eligible" && "✓ الأهلية سارية"}
                {result === "inactive" && "الوثيقة غير نشطة"}
                {result === "not_found" && "لم يتم العثور على تغطية"}
                {result === "unavailable" && "الخدمة غير متاحة حالياً"}
              </p>
              {requestId && (
                <p className="text-[10px] text-slate-500 mt-1 text-right" dir="ltr">
                  Request ID: {requestId}
                </p>
              )}
            </div>
          </div>
          
          {policies.length > 0 && (
            <div className="pt-2 border-t border-current/10">
              <p className="text-[10px] text-slate-600 font-semibold mb-1 text-right">الوثائق المغطاة:</p>
              <ul className="space-y-1">
                {policies.map((policy, idx) => (
                  <li key={idx} className="text-[10px] text-slate-600 text-right flex items-center gap-1.5 justify-end">
                    <span dir="ltr" className="font-mono text-slate-400">({policy.reference})</span>
                    <span>{policy.label}</span>
                    <span className="text-emerald-600">•</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {error && (
        <div className="flex items-start gap-3 rounded-xl bg-red-50 border border-red-200 px-4 py-3">
          <AlertCircle className="h-4 w-4 text-red-600 mt-0.5 shrink-0" />
          <p className="text-xs text-red-700 text-right">{error}</p>
        </div>
      )}
    </div>
  );
}
